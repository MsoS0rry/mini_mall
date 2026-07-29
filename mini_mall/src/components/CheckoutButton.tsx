"use client";

import { useTransition } from "react";
import { createOrder } from "@/lib/actions/order";

export function CheckoutButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => createOrder())}
      disabled={isPending}
      className="w-full rounded-xl py-3.5 text-sm font-bold text-white transition-all hover:shadow-lg disabled:opacity-50"
      style={{ background: "linear-gradient(135deg, #e17055, #f08a73)" }}
    >
      {isPending ? "处理中..." : "去结算"}
    </button>
  );
}
