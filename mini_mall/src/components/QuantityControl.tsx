"use client";

import { useTransition } from "react";
import { updateCartItem } from "@/lib/actions/cart";

export function QuantityControl({
  cartItemId,
  quantity,
  max,
}: {
  cartItemId: string;
  quantity: number;
  max: number;
}) {
  const [isPending, startTransition] = useTransition();

  const update = (newQty: number) => {
    if (newQty < 1 || newQty > max || isPending) return;
    startTransition(() => updateCartItem(cartItemId, newQty));
  };

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => update(quantity - 1)}
        disabled={isPending || quantity <= 1}
        className="h-8 w-8 rounded-lg border border-border text-sm text-gray-500 transition hover:border-brand hover:text-brand disabled:opacity-30"
      >
        −
      </button>
      <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
      <button
        onClick={() => update(quantity + 1)}
        disabled={isPending || quantity >= max}
        className="h-8 w-8 rounded-lg border border-border text-sm text-gray-500 transition hover:border-brand hover:text-brand disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}
