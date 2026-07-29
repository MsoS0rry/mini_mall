"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/actions/cart";

export function AddToCartForm({
  productId,
  max,
  compact,
}: {
  productId: string;
  max: number;
  compact?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleAdd = () => {
    startTransition(async () => {
      try {
        await addToCart(productId, 1);
        router.push("/cart");
      } catch {
        router.push("/auth/login");
      }
    });
  };

  if (compact) {
    return (
      <button
        onClick={handleAdd}
        disabled={isPending}
        className="mt-2 w-full rounded bg-blue-600 px-4 py-1.5 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isPending ? "添加中..." : "加入购物车"}
      </button>
    );
  }

  return (
    <button
      onClick={handleAdd}
      disabled={isPending || max === 0}
      className="rounded bg-blue-600 px-8 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {isPending ? "添加中..." : "加入购物车"}
    </button>
  );
}
