"use client";

import { useTransition } from "react";
import { payOrder } from "@/lib/actions/order";

export function PayButton({ orderId }: { orderId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => payOrder(orderId))}
      disabled={isPending}
      className="rounded bg-green-600 px-6 py-2 text-white hover:bg-green-700 disabled:opacity-50"
    >
      {isPending ? "处理中..." : "确认支付"}
    </button>
  );
}
