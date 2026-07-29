import { prisma } from "@/lib/prisma";
import { updateProduct } from "@/lib/actions/admin";
import { notFound } from "next/navigation";

export default async function EditProductPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, searchParams] = await Promise.all([
    props.params,
    props.searchParams,
  ]);
  const error = searchParams.error;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!product) notFound();

  return (
    <div>
      <h1 className="text-2xl font-bold">编辑商品</h1>

      {error && (
        <p className="mt-2 rounded bg-red-50 p-3 text-sm text-red-600">
          {decodeURIComponent(error)}
        </p>
      )}

      <form action={updateProduct.bind(null, id)} className="mt-6 max-w-lg space-y-4">
        <div>
          <label className="block text-sm font-medium">名称</label>
          <input name="name" defaultValue={product.name} required
            className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </div>
        <div>
          <label className="block text-sm font-medium">描述</label>
          <textarea name="description" defaultValue={product.description} rows={3}
            className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium">价格 (¥)</label>
            <input name="price" type="number" step="0.01" defaultValue={product.price} required
              className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium">库存</label>
            <input name="stock" type="number" defaultValue={product.stock}
              className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium">图片 URL</label>
          <input name="imageUrl" defaultValue={product.imageUrl} placeholder="留空则自动生成卡通图片"
            className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20" />
          <p className="mt-1 text-xs text-muted">填入 http/https 链接使用真实图片，留空则根据商品名自动生成卡通插图</p>
        </div>
        <div>
          <label className="block text-sm font-medium">分类</label>
          <select name="categoryId" defaultValue={product.categoryId} required
            className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button type="submit"
          className="rounded-lg bg-brand px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark hover:shadow-md">
          保存
        </button>
      </form>
    </div>
  );
}
