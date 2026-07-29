import { prisma } from "@/lib/prisma";
import { updateOrderStatus } from "@/lib/actions/admin";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";

const STATUS_LABELS: Record<string, string> = {
  PENDING: "待支付",
  PAID: "已支付",
  SHIPPED: "已发货",
  CANCELLED: "已取消",
};

export default async function AdminOrderDetailPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, searchParams] = await Promise.all([
    props.params,
    props.searchParams,
  ]);
  const error = searchParams.error;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { product: true } },
    },
  });

  if (!order) notFound();

  return (
    <div>
      <h1 className="text-2xl font-bold">订单详情</h1>

      {error && (
        <p className="mt-2 rounded bg-red-50 p-3 text-sm text-red-600">
          {decodeURIComponent(error)}
        </p>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {/* 订单信息 */}
        <div className="rounded-lg border p-6">
          <h2 className="font-medium">订单信息</h2>
          <div className="mt-3 space-y-2 text-sm text-gray-600">
            <p>订单号：{order.id}</p>
            <p>用户：{order.user.name || order.user.email}</p>
            <p>创建时间：{order.createdAt.toLocaleString("zh-CN")}</p>
            <p>
              金额：
              <span className="font-bold text-red-600">
                ¥{order.totalAmount.toFixed(2)}
              </span>
            </p>
            <p>
              当前状态：
              <span className="font-medium">
                {STATUS_LABELS[order.status] || order.status}
              </span>
            </p>
          </div>

          {/* 状态修改 */}
          <form
            action={updateOrderStatus.bind(null, order.id)}
            className="mt-4 flex items-center gap-3"
          >
            <select
              name="status"
              defaultValue={order.status}
              className="rounded border px-3 py-2 text-sm outline-none"
            >
              <option value="PENDING">待支付</option>
              <option value="PAID">已支付</option>
              <option value="SHIPPED">已发货</option>
              <option value="CANCELLED">已取消</option>
            </select>
            <button
              type="submit"
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark hover:shadow-md"
            >
              更新状态
            </button>
          </form>
        </div>

        {/* 商品列表 */}
        <div className="rounded-lg border p-6">
          <h2 className="font-medium">商品列表</h2>
          <div className="mt-3 space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-sm">
                <ProductImage
                  productName={item.product.name}
                  imageUrl={item.product.imageUrl}
                  className="h-10 w-10 rounded object-cover"
                />
                <Link
                  href={`/products/${item.product.id}`}
                  className="flex-1 hover:text-blue-600"
                >
                  {item.product.name}
                </Link>
                <span className="text-gray-500">
                  ¥{item.price.toFixed(2)} × {item.quantity}
                </span>
                <span className="font-medium">
                  ¥{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
