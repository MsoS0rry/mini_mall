import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/ProductCard";
import { CategorySidebar } from "@/components/CategorySidebar";
import { Pagination } from "@/components/Pagination";

const PAGE_SIZE = 12;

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
  const showHero = !query && !categoryId && currentPage === 1;

  return (
    <div>
      {/* Hero Banner */}
      {showHero && (
        <div className="hero-pattern -mt-6 -mx-6 mb-8 rounded-b-3xl px-8 pb-10 pt-12">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
              发现你的<span className="text-brand">心头好</span>
            </h1>
            <p className="mt-3 text-lg text-muted">
              精选好物，品质生活 — 全场满 ¥99 包邮
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
              {categories.slice(0, 4).map((cat, i) => {
                const icons = ["👗", "💻", "🍜", "🏠"];
                return (
                  <Link
                    key={cat.id}
                    href={`/?category=${cat.id}`}
                    className="rounded-2xl border border-white/60 bg-white/70 px-5 py-3 font-medium text-gray-700 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md"
                  >
                    <span className="mr-2">{icons[i]}</span>
                    {cat.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 搜索提示 */}
      {query && (
        <p className="mb-4 text-sm text-muted">
          搜索 &quot;{query}&quot; 结果：{totalCount} 件
        </p>
      )}

      {/* 商品区 */}
      <div className="flex gap-6">
        <CategorySidebar
          categories={categories}
          activeCategoryId={categoryId}
        />

        <div className="flex-1">
          {products.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-5xl">📦</p>
              <p className="mt-4 text-muted">暂无商品</p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">
                  {categoryId
                    ? categories.find((c) => c.id === categoryId)?.name || "商品列表"
                    : "全部商品"}
                </h2>
                <span className="text-sm text-muted">共 {totalCount} 件</span>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </>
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
    </div>
  );
}
