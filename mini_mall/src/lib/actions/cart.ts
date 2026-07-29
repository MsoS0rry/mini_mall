"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-utils";

async function getUserId() {
  const session = await requireAuth();
  if (!session.user?.id) redirect("/auth/login");
  return session.user.id;
}

export async function addToCart(productId: string, quantity: number = 1) {
  const userId = await getUserId();

  // 服务端校验：数量必须为正整数
  if (!Number.isInteger(quantity) || quantity < 1) {
    return;
  }

  // 服务端校验：商品存在且库存充足
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { stock: true },
  });
  if (!product) {
    return;
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  const newQuantity = existing ? existing.quantity + quantity : quantity;

  // 服务器端库存上限校验
  // 注意：当前静默截断到库存上限而非报错，因为 AddToCartForm 客户端未处理返回值。
  // 如需用户提示，需同步改造 AddToCartForm 组件接收 { error?: string } 返回值。
  if (newQuantity > product.stock) {
    // 最多添加到库存上限
    const maxAdd = product.stock - (existing?.quantity ?? 0);
    if (maxAdd <= 0) {
      return;
    }
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: product.stock },
      });
    } else {
      await prisma.cartItem.create({
        data: { userId, productId, quantity: product.stock },
      });
    }
  } else if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { userId, productId, quantity },
    });
  }

  revalidatePath("/cart");
}

export async function updateCartItem(cartItemId: string, quantity: number) {
  const userId = await getUserId();

  // 服务端校验：数量必须为正整数或 0
  if (!Number.isInteger(quantity) || quantity < 0) {
    return;
  }

  if (quantity === 0) {
    await prisma.cartItem.deleteMany({
      where: { id: cartItemId, userId },
    });
  } else {
    // 校验库存上限
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { product: { select: { stock: true } } },
    });
    if (cartItem && quantity > cartItem.product.stock) {
      return; // 超过库存上限，静默忽略
    }

    await prisma.cartItem.updateMany({
      where: { id: cartItemId, userId },
      data: { quantity },
    });
  }

  revalidatePath("/cart");
}

export async function removeFromCart(cartItemId: string) {
  const userId = await getUserId();
  await prisma.cartItem.deleteMany({
    where: { id: cartItemId, userId },
  });
  revalidatePath("/cart");
}
