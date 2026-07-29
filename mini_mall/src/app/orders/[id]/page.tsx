import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { PayButton } from "@/components/PayButton";
import { ProductImage } from "@/components/ProductImage";
import Link from "next/link";
import { getLevelLabel } from "@/lib/membership";
import { auth } from "@/auth";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "待支付",
  PAID: "已支付",
  SHIPPED: "已发货",
  CANCELLED: "已取消",
};

export default async function OrderDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAuth();
  const userId = session.user?.id;
  if (!userId) redirect("/auth/login");

  const { id } = await props.params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } }, user: true },
  });

  if (!order || order.userId !== userId) notFound();

  // 获取会员信息
  const membershipLabel = getLevelLabel(order.user.membershipLevel as 0 | 1 | 2 | 3);

  return (
    <div>
      <h1 className="text-2xl font-bold">订单详情</h1>

      <div className="mt-6 rounded-lg border p-6">
        <div className="flex flex-wrap justify-between gap-4 text-sm">
          <div>
            <p>订单号：{order.id}</p>
            <p className="mt-1 text-gray-500">
              创建时间：{order.createdAt.toLocaleString("zh-CN")}
            </p>
            <p className="text-gray-500">
              会员等级：{membershipLabel}
            </p>
          </div>
          <div className="text-right">
            <span
              className={`inline-block rounded px-3 py-1 text-sm font-medium ${
                order.status === "PAID" || order.status === "SHIPPED"
                  ? "bg-green-100 text-green-700"
                  : order.status === "CANCELLED"
                    ? "bg-gray-100 text-gray-500"
                    : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {STATUS_LABELS[order.status] || order.status}
            </span>
            {order.status === "PENDING" && (
              <div className="mt-4">
                <PayButton orderId={order.id} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 商品列表 */}
      <div className="mt-6 space-y-4">
        <h2 className="font-medium">商品信息</h2>
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 rounded-lg border p-4"
          >
            <ProductImage
              productName={item.product.name}
              imageUrl={item.product.imageUrl}
              className="h-16 w-16 rounded object-cover"
            />
            <div className="flex-1">
              <Link
                href={`/products/${item.product.id}`}
                className="font-medium hover:text-blue-600"
              >
                {item.product.name}
              </Link>
              <p className="text-sm text-gray-500">
                ¥{item.price.toFixed(2)} × {item.quantity}
              </p>
            </div>
            <p className="font-medium">
              ¥{(item.price * item.quantity).toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t pt-4 text-right text-xl font-bold">
        实付金额：<span className="text-red-600">¥{order.totalAmount.toFixed(2)}</span>
      </div>
    </div>
  );
}
