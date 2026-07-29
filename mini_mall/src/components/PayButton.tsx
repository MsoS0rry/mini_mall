"use client";

import { useTransition } from "react";
import { payOrder } from "@/lib/actions/order";

export function PayButton({ orderId }: { orderId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => payOrder(orderId))}
      disabled={isPending}
      className="rounded-xl px-6 py-2.5 text-sm font-bold text-white transition-all hover:shadow-lg disabled:opacity-50"
      style={{ background: "linear-gradient(135deg, #00b894, #00cec9)" }}
    >
      {isPending ? "处理中..." : "确认支付"}
    </button>
  );
}
