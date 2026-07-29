import { prisma } from "@/lib/prisma";
import { deleteProduct } from "@/lib/actions/admin";
import Link from "next/link";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">商品管理</h1>
        <Link
          href="/admin/products/new"
          className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition hover:shadow-md" style={{ background: "linear-gradient(135deg, #e17055, #f08a73)" }}
        >
          新增商品
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-gray-500">
            <tr>
              <th className="py-3 pr-4">名称</th>
              <th className="py-3 pr-4">分类</th>
              <th className="py-3 pr-4">价格</th>
              <th className="py-3 pr-4">库存</th>
              <th className="py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="py-3 pr-4">{p.name}</td>
                <td className="py-3 pr-4 text-gray-500">
                  {p.category?.name}
                </td>
                <td className="py-3 pr-4">¥{p.price.toFixed(2)}</td>
                <td className="py-3 pr-4">{p.stock}</td>
                <td className="flex gap-2 py-3">
                  <Link
                    href={`/admin/products/${p.id}/edit`}
                    className="text-blue-600 hover:underline"
                  >
                    编辑
                  </Link>
                  <form action={deleteProduct.bind(null, p.id)}>
                    <button type="submit" className="text-red-500 hover:underline">
                      删除
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
