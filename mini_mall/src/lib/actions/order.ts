"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-utils";
import {
  getMembershipLevel,
  applyDiscount,
} from "@/lib/membership";

export async function createOrder() {
  const session = await requireAuth();
  const userId = session.user?.id;
  if (!userId) redirect("/auth/login");

  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
  });

  if (cartItems.length === 0) {
    redirect("/cart");
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/auth/login");

  const level = getMembershipLevel(user.totalSpent);
  const rawTotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const finalTotal = applyDiscount(rawTotal, level);

  // 原子操作：创建订单 + 清空购物车
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        userId,
        totalAmount: finalTotal,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
    });

    await tx.cartItem.deleteMany({ where: { userId } });

    return created;
  });

  revalidatePath("/orders");
  redirect(`/orders/${order.id}`);
}

export async function payOrder(orderId: string) {
  const session = await requireAuth();
  const userId = session.user?.id;
  if (!userId) redirect("/auth/login");

  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order || order.userId !== userId) {
    redirect("/orders");
  }

  if (order.status !== "PENDING") {
    redirect(`/orders/${orderId}`);
  }

  // 原子操作：更新订单状态 + 累加消费金额
  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: "PAID" },
    });

    const user = await tx.user.findUnique({ where: { id: userId } });
    if (user) {
      const newTotal = user.totalSpent + order.totalAmount;
      const newLevel = getMembershipLevel(newTotal);
      const finalLevel = Math.max(user.membershipLevel, newLevel);

      await tx.user.update({
        where: { id: userId },
        data: { totalSpent: newTotal, membershipLevel: finalLevel },
      });
    }
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
}
