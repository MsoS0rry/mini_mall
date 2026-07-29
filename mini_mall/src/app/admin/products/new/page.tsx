import { prisma } from "@/lib/prisma";
import { createProduct } from "@/lib/actions/admin";

export default async function NewProductPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const error = searchParams.error;
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <h1 className="text-2xl font-bold">新增商品</h1>

      {error && (
        <p className="mt-2 rounded bg-red-50 p-3 text-sm text-red-600">
          {decodeURIComponent(error)}
        </p>
      )}

      <form action={createProduct} className="mt-6 max-w-lg space-y-4">
        <div>
          <label className="block text-sm font-medium">名称</label>
          <input name="name" required
            className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </div>
        <div>
          <label className="block text-sm font-medium">描述</label>
          <textarea name="description" rows={3}
            className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium">价格 (¥)</label>
            <input name="price" type="number" step="0.01" required
              className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium">库存</label>
            <input name="stock" type="number" defaultValue={0}
              className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium">图片 URL</label>
          <input name="imageUrl" defaultValue="" placeholder="留空则自动生成卡通图片"
            className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
          <p className="mt-1 text-xs text-muted">填入 http/https 链接使用真实图片，留空则根据商品名自动生成卡通插图</p>
        </div>
        <div>
          <label className="block text-sm font-medium">分类</label>
          <select name="categoryId" required
            className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20">
            <option value="">选择分类</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button type="submit"
          className="rounded-lg bg-brand px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark hover:shadow-md">
          创建
        </button>
      </form>
    </div>
  );
}
