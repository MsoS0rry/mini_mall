"use client";

import { generateProductImage, PLACEHOLDER_IMAGE } from "@/lib/product-images";

interface ProductImageProps {
  productName: string;
  categoryName?: string | null;
  imageUrl?: string | null;
  alt?: string;
  className?: string;
}

/**
 * 商品图片组件 — 统一处理真实图片与卡通占位图。
 * - 有 imageUrl 时直接展示
 * - 无 imageUrl 时根据商品名+分类自动生成卡通 SVG
 */
export function ProductImage({
  productName,
  categoryName,
  imageUrl,
  alt,
  className,
}: ProductImageProps) {
  const src =
    imageUrl && imageUrl.trim() !== ""
      ? imageUrl
      : generateProductImage(productName, categoryName ?? undefined);

  return (
    <img
      src={src}
      alt={alt ?? productName}
      className={className}
      onError={(e) => {
        // 如果外部图片加载失败，回退到卡通占位图
        const target = e.currentTarget;
        if (!target.src.startsWith("data:")) {
          target.src =
            imageUrl && imageUrl.trim() !== ""
              ? generateProductImage(productName, categoryName ?? undefined)
              : PLACEHOLDER_IMAGE;
        }
      }}
    />
  );
}
