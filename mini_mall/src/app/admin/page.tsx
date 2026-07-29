import { prisma } from "@/lib/prisma";

export default async function AdminDashboard() {
  const [productCount, orderCount, revenue] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { status: { in: ["PAID", "SHIPPED"] } },
    }),
  ]);

  const stats = [
    { label: "商品总数", value: productCount },
    { label: "订单总数", value: orderCount },
    {
      label: "已支付收入",
      value: `¥${(revenue._sum.totalAmount || 0).toFixed(2)}`,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">仪表盘</h1>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-lg border bg-white p-6 text-center"
          >
            <p className="text-3xl font-bold text-blue-600">{s.value}</p>
            <p className="mt-2 text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
