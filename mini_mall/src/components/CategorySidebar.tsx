import Link from "next/link";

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
      <h2 className="mb-3 text-sm font-medium text-gray-900">商品分类</h2>
      <ul className="space-y-1">
        <li>
          <Link
            href="/"
            className={`block rounded px-3 py-1.5 text-sm ${
              !activeCategoryId
                ? "bg-blue-50 font-medium text-blue-700"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            全部分类
          </Link>
        </li>
        {categories.map((cat) => (
          <li key={cat.id}>
            <Link
              href={`/?category=${cat.id}`}
              className={`block rounded px-3 py-1.5 text-sm ${
                activeCategoryId === cat.id
                  ? "bg-blue-50 font-medium text-blue-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              {cat.name}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
