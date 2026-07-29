import { requireAdmin } from "@/lib/auth-utils";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  const links = [
    { href: "/admin", label: "仪表盘" },
    { href: "/admin/products", label: "商品管理" },
    { href: "/admin/orders", label: "订单管理" },
    { href: "/admin/categories", label: "分类管理" },
  ];

  return (
    <div className="flex gap-6">
      <aside className="w-44 shrink-0">
        <h2 className="mb-3 text-sm font-bold text-gray-800">后台管理</h2>
        <nav className="space-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-500 transition hover:bg-surface hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1">{children}</main>
    </div>
  );
}
