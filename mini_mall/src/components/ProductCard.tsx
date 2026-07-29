import Link from "next/link";
import { AddToCartForm } from "@/components/AddToCartForm";
import { ProductImage } from "@/components/ProductImage";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl: string;
    stock: number;
    category?: { name: string } | null;
  };
}

function getBadge(product: ProductCardProps["product"]): { text: string; color: string } | null {
  if (product.stock <= 50) return { text: "限量", color: "bg-gradient-to-r from-purple-500 to-pink-500" };
  if (product.price >= 500) return { text: "热卖", color: "bg-gradient-to-r from-brand to-orange-400" };
  if (product.price <= 50) return { text: "超值", color: "bg-gradient-to-r from-green-400 to-emerald-500" };
  if (product.category?.name === "数码") return { text: "新品", color: "bg-gradient-to-r from-accent to-accent-light" };
  return null;
}

export function ProductCard({ product }: ProductCardProps) {
  const badge = getBadge(product);
  const hasDiscount = product.price >= 300;
  const fakeOriginalPrice = hasDiscount ? Math.round(product.price * 1.3) : 0;

  return (
    <div className="group animate-float-up overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <Link href={`/products/${product.id}`} className="relative block">
        <div className="aspect-square overflow-hidden bg-gradient-to-br from-surface to-gray-50">
          <ProductImage
            productName={product.name}
            categoryName={product.category?.name}
            imageUrl={product.imageUrl}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          {/* 渐变遮罩 */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        {/* 标签 */}
        {badge && (
          <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold text-white shadow-sm ${badge.color}`}>
            {badge.text}
          </span>
        )}
      </Link>

      <div className="space-y-2 p-3.5">
        {product.category && (
          <p className="text-xs font-medium text-muted">{product.category.name}</p>
        )}
        <Link href={`/products/${product.id}`}>
          <h3 className="text-sm font-semibold leading-snug text-gray-800 line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-brand">¥{product.price.toFixed(0)}</span>
          {hasDiscount && (
            <span className="text-xs text-muted line-through">¥{fakeOriginalPrice}</span>
          )}
        </div>
        {product.stock > 0 ? (
          <AddToCartForm productId={product.id} max={product.stock} />
        ) : (
          <p className="text-xs text-muted">暂时缺货</p>
        )}
      </div>
    </div>
  );
}
