import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ProductCard";
import { CategorySidebar } from "@/components/CategorySidebar";
import { Pagination } from "@/components/Pagination";

const PAGE_SIZE = 8;

export default async function HomePage(props: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams.q || "";
  const categoryId = searchParams.category || "";
  const currentPage = Math.max(1, parseInt(searchParams.page || "1"));

  const where: any = {};
  if (query) {
    where.OR = [
      { name: { contains: query } },
      { description: { contains: query } },
    ];
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }

  const [products, totalCount, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <div className="flex gap-6">
      <CategorySidebar
        categories={categories}
        activeCategoryId={categoryId}
      />

      <div className="flex-1">
        {query && (
          <p className="mb-4 text-sm text-gray-500">
            搜索 &quot;{query}&quot; 结果：{totalCount} 件
          </p>
        )}

        {products.length === 0 ? (
          <p className="py-12 text-center text-gray-400">暂无商品</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            query={query}
            categoryId={categoryId}
          />
        )}
      </div>
    </div>
  );
}
