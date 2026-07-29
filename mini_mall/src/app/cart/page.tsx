import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { QuantityControl } from "@/components/QuantityControl";
import { RemoveButton } from "@/components/RemoveButton";
import { CheckoutButton } from "@/components/CheckoutButton";
import { ProductImage } from "@/components/ProductImage";
import Link from "next/link";

export default async function CartPage() {
  const session = await requireAuth();
  const userId = session.user?.id;
  if (!userId) redirect("/auth/login");

  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  const total = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div>
      <h1 className="text-2xl font-bold">购物车</h1>

      {cartItems.length === 0 ? (
        <div className="py-16 text-center text-gray-400">
          <p className="mb-4">购物车是空的</p>
          <Link href="/" className="text-blue-600 hover:underline">
            去逛逛
          </Link>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-6 lg:flex-row">
          {/* 商品列表 */}
          <div className="flex-1 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-lg border p-4"
              >
                <ProductImage
                  productName={item.product.name}
                  imageUrl={item.product.imageUrl}
                  className="h-20 w-20 rounded object-cover"
                />
                <div className="flex-1">
                  <Link
                    href={`/products/${item.product.id}`}
                    className="font-medium hover:text-blue-600"
                  >
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-sm text-red-600">
                    ¥{item.product.price.toFixed(2)}
                  </p>
                </div>
                <QuantityControl
                  cartItemId={item.id}
                  quantity={item.quantity}
                  max={item.product.stock}
                />
                <p className="w-20 text-right font-medium">
                  ¥{(item.product.price * item.quantity).toFixed(2)}
                </p>
                <RemoveButton cartItemId={item.id} />
              </div>
            ))}
          </div>

          {/* 结算 */}
          <div className="w-full lg:w-72">
            <div className="sticky top-20 rounded-lg border p-6">
              <div className="flex justify-between text-lg font-bold">
                <span>合计</span>
                <span className="text-red-600">¥{total.toFixed(2)}</span>
              </div>
              <div className="mt-4">
                <CheckoutButton />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
