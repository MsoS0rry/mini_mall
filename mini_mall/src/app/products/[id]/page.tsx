import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AddToCartForm } from "@/components/AddToCartForm";
import { ProductImage } from "@/components/ProductImage";

export default async function ProductDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) notFound();

  return (
    <div className="flex flex-col gap-8 md:flex-row">
      {/* 商品图片 */}
      <div className="w-full md:w-1/2">
        <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
          <ProductImage
            productName={product.name}
            categoryName={product.category?.name}
            imageUrl={product.imageUrl}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* 商品信息 */}
      <div className="flex flex-1 flex-col gap-4">
        <nav className="text-sm text-gray-400">
          <Link href="/" className="hover:text-blue-600">
            首页
          </Link>
          <span className="mx-1">/</span>
          <Link
            href={`/?category=${product.categoryId}`}
            className="hover:text-blue-600"
          >
            {product.category?.name}
          </Link>
        </nav>

        <h1 className="text-2xl font-bold">{product.name}</h1>

        <p className="text-3xl font-bold text-red-600">
          ¥{product.price.toFixed(2)}
        </p>

        <div className="text-sm text-gray-500">
          {product.stock > 0 ? (
            <span className="text-green-600">库存 {product.stock} 件</span>
          ) : (
            <span className="text-red-500">暂时缺货</span>
          )}
        </div>

        <p className="leading-relaxed text-gray-600">{product.description}</p>

        <div className="mt-4">
          <AddToCartForm productId={product.id} max={product.stock} />
        </div>
      </div>
    </div>
  );
}
