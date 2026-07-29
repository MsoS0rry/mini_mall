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

  // 服务端库存校验
  for (const item of cartItems) {
    if (item.quantity < 1) {
      redirect("/cart?error=商品数量无效");
    }
    if (item.quantity > item.product.stock) {
      redirect(`/cart?error=${encodeURIComponent(`"${item.product.name}" 库存不足（剩余 ${item.product.stock} 件）`)}`);
    }
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/auth/login");

  const level = getMembershipLevel(user.totalSpent);
  const rawTotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const finalTotal = applyDiscount(rawTotal, level);

  // 原子操作：校验库存 → 创建订单 → 扣减库存 → 清空购物车
  try {
    const order = await prisma.$transaction(async (tx) => {
      // 在事务内二次校验库存（防止并发超卖）
      for (const item of cartItems) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { stock: true, name: true },
        });
        if (!product || item.quantity > product.stock) {
          throw new Error(
            `INSUFFICIENT_STOCK||${product?.name ?? item.productId}||${product?.stock ?? 0}`
          );
        }
      }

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

      // 扣减库存
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      await tx.cartItem.deleteMany({ where: { userId } });

      return created;
    });

    revalidatePath("/orders");
    redirect(`/orders/${order.id}`);
  } catch (error: any) {
    if (error?.message?.startsWith("INSUFFICIENT_STOCK||")) {
      const parts = error.message.split("||");
      const productName = parts[1] || "商品";
      const remaining = parts[2] || "0";
      redirect(
        `/cart?error=${encodeURIComponent(`"${productName}" 库存不足（剩余 ${remaining} 件），请重新下单`)}`
      );
    }
    throw error;
  }
}

export async function payOrder(orderId: string) {
  const session = await requireAuth();
  const userId = session.user?.id;
  if (!userId) redirect("/auth/login");

  // 原子操作：校验归属权 → 更新状态 → 累加消费金额
  try {
    await prisma.$transaction(async (tx) => {
      // 在事务内原子性校验归属权和状态（消除 TOCTOU）
      const order = await tx.order.findUnique({
        where: { id: orderId },
      });

      if (!order || order.userId !== userId) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (order.status !== "PENDING") {
        throw new Error("ORDER_NOT_PENDING");
      }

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
  } catch (error: any) {
    if (error?.message === "ORDER_NOT_FOUND") {
      redirect("/orders");
    }
    if (error?.message === "ORDER_NOT_PENDING") {
      redirect(`/orders/${orderId}`);
    }
    throw error;
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
}
