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
        className="rounded border px-2 text-sm hover:bg-gray-50 disabled:opacity-30"
      >
        −
      </button>
      <span className="w-8 text-center text-sm">{quantity}</span>
      <button
        onClick={() => update(quantity + 1)}
        disabled={isPending || quantity >= max}
        className="rounded border px-2 text-sm hover:bg-gray-50 disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}
