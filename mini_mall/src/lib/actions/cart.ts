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

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + quantity },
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

  if (quantity < 1) {
    await prisma.cartItem.deleteMany({
      where: { id: cartItemId, userId },
    });
  } else {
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
