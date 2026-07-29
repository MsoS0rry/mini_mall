"use client";

import { useTransition } from "react";
import { createOrder } from "@/lib/actions/order";

export function CheckoutButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => createOrder())}
      disabled={isPending}
      className="w-full rounded bg-blue-600 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {isPending ? "处理中..." : "结算"}
    </button>
  );
}
