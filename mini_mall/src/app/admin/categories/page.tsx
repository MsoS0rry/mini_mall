import { prisma } from "@/lib/prisma";
import { createCategory, deleteCategory } from "@/lib/actions/admin";

export default async function AdminCategoriesPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const error = searchParams.error;

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">分类管理</h1>

      {error && (
        <p className="mt-2 rounded bg-red-50 p-3 text-sm text-red-600">
          {decodeURIComponent(error)}
        </p>
      )}

      <form action={createCategory} className="mt-6 flex gap-3">
        <input
          name="name"
          placeholder="输入分类名称"
          required
          className="flex-1 rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="rounded-lg px-6 py-2 text-sm font-semibold text-white transition hover:shadow-md" style={{ background: "linear-gradient(135deg, #e17055, #f08a73)" }}
        >
          新增
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between rounded border px-4 py-3"
          >
            <div>
              <span className="font-medium">{cat.name}</span>
              <span className="ml-2 text-sm text-gray-400">
                {cat._count.products} 件商品
              </span>
            </div>
            <form action={deleteCategory.bind(null, cat.id)}>
              <button
                type="submit"
                className="text-sm text-red-500 hover:text-red-700"
              >
                删除
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
