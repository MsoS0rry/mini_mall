"use client";

import { useTransition } from "react";
import { removeFromCart } from "@/lib/actions/cart";

export function RemoveButton({ cartItemId }: { cartItemId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => removeFromCart(cartItemId))}
      disabled={isPending}
      className="text-xs text-gray-400 hover:text-red-600 disabled:opacity-30"
    >
      {isPending ? "删除中..." : "删除"}
    </button>
  );
}
