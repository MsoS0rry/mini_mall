"use client";

import { useState, useCallback } from "react";
import { addToCart } from "@/lib/actions/cart";

export function AddToCartForm({
  productId,
  max,
}: {
  productId: string;
  max: number;
}) {
  const [quantity, setQuantity] = useState(1);
  const [pending, setPending] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAdd = useCallback(async () => {
    if (pending || added) return;
    setPending(true);
    try {
      await addToCart(productId, quantity);
      setAdded(true);
      setTimeout(() => {
        setAdded(false);
        setQuantity(1);
      }, 2500);
    } catch {
      window.location.href = "/auth/login";
    } finally {
      setPending(false);
    }
  }, [productId, quantity, pending, added]);

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        disabled={pending || quantity <= 1}
        className="h-8 w-8 rounded-lg border border-border text-sm text-gray-500 transition hover:border-brand hover:text-brand disabled:opacity-30"
      >
        −
      </button>
      <span className="w-7 text-center text-sm font-semibold text-gray-700">{quantity}</span>
      <button
        onClick={() => setQuantity((q) => Math.min(max, q + 1))}
        disabled={pending || quantity >= max}
        className="h-8 w-8 rounded-lg border border-border text-sm text-gray-500 transition hover:border-brand hover:text-brand disabled:opacity-30"
      >
        +
      </button>
      <button
        onClick={handleAdd}
        disabled={pending || added || max === 0}
        className="flex-1 rounded-lg py-1.5 text-xs font-semibold text-white transition-all disabled:opacity-50"
        style={{ background: added ? "#00b894" : "linear-gradient(135deg, #e17055, #f08a73)" }}
      >
        {pending ? "..." : added ? "已添加 ✓" : "加入购物车"}
      </button>
    </div>
  );
}
