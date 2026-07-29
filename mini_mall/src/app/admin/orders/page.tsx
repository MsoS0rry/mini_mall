import { prisma } from "@/lib/prisma";
import Link from "next/link";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "待支付",
  PAID: "已支付",
  SHIPPED: "已发货",
  CANCELLED: "已取消",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">订单管理</h1>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-gray-500">
            <tr>
              <th className="py-3 pr-4">订单号</th>
              <th className="py-3 pr-4">用户</th>
              <th className="py-3 pr-4">金额</th>
              <th className="py-3 pr-4">状态</th>
              <th className="py-3 pr-4">时间</th>
              <th className="py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b">
                <td className="py-3 pr-4 font-mono text-xs">
                  {o.id.slice(0, 8)}...
                </td>
                <td className="py-3 pr-4">{o.user.name || o.user.email}</td>
                <td className="py-3 pr-4">¥{o.totalAmount.toFixed(2)}</td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-xs ${
                      o.status === "PAID" || o.status === "SHIPPED"
                        ? "bg-green-100 text-green-700"
                        : o.status === "CANCELLED"
                          ? "bg-gray-100 text-gray-500"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {STATUS_LABELS[o.status] || o.status}
                  </span>
                </td>
                <td className="py-3 pr-4 text-gray-500">
                  {o.createdAt.toLocaleDateString("zh-CN")}
                </td>
                <td className="py-3">
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    详情
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
