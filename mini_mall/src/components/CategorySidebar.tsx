import Link from "next/link";

const CATEGORY_ICONS: Record<string, string> = {
  "服装": "👗",
  "数码": "💻",
  "食品": "🍜",
  "家居": "🏠",
};

interface CategorySidebarProps {
  categories: { id: string; name: string }[];
  activeCategoryId: string;
}

export function CategorySidebar({
  categories,
  activeCategoryId,
}: CategorySidebarProps) {
  return (
    <aside className="w-44 shrink-0">
      <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-gray-800">📂 商品分类</h2>
        <ul className="space-y-0.5">
          <li>
            <Link
              href="/"
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                !activeCategoryId
                  ? "bg-brand/10 text-brand"
                  : "text-gray-500 hover:bg-surface hover:text-brand"
              }`}
            >
              <span className="text-base">🛍️</span>
              <span>全部分类</span>
            </Link>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <Link
                href={`/?category=${cat.id}`}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  activeCategoryId === cat.id
                    ? "bg-brand/10 text-brand"
                    : "text-gray-500 hover:bg-surface hover:text-brand"
                }`}
              >
                <span className="text-base">{CATEGORY_ICONS[cat.name] || "📦"}</span>
                <span>{cat.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
