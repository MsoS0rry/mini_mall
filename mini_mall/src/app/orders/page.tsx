import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "待支付",
  PAID: "已支付",
  SHIPPED: "已发货",
  CANCELLED: "已取消",
};

export default async function OrderListPage() {
  const session = await requireAuth();
  const userId = session.user?.id;
  if (!userId) redirect("/auth/login");

  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: true } } },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">我的订单</h1>

      {orders.length === 0 ? (
        <p className="py-16 text-center text-gray-400">暂无订单</p>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-lg border p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">
                    订单号：{order.id.slice(0, 8)}...
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {order.createdAt.toLocaleDateString("zh-CN")} ·{" "}
                    {order.items.length} 件商品
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">
                    ¥{order.totalAmount.toFixed(2)}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded px-2 py-0.5 text-xs ${
                      order.status === "PAID" || order.status === "SHIPPED"
                        ? "bg-green-100 text-green-700"
                        : order.status === "CANCELLED"
                          ? "bg-gray-100 text-gray-500"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
