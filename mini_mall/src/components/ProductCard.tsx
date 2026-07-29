import Link from "next/link";
import { AddToCartForm } from "@/components/AddToCartForm";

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

export function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="group rounded-lg border bg-white transition-shadow hover:shadow-lg">
      <Link href={`/products/${product.id}`}>
        <div className="aspect-square overflow-hidden rounded-t-lg bg-gray-100">
          <img
            src={product.imageUrl || "/placeholder.png"}
            alt={product.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        </div>
      </Link>
      <div className="p-4">
        <Link href={`/products/${product.id}`}>
          <h3 className="text-sm font-medium line-clamp-1">{product.name}</h3>
        </Link>
        {product.category && (
          <p className="mt-1 text-xs text-gray-400">{product.category.name}</p>
        )}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-red-600">
            ¥{product.price.toFixed(2)}
          </span>
          {product.stock === 0 && (
            <span className="text-xs text-gray-400">已售罄</span>
          )}
        </div>
        {product.stock > 0 && (
          <AddToCartForm productId={product.id} max={product.stock} compact />
        )}
      </div>
    </div>
  );
}
