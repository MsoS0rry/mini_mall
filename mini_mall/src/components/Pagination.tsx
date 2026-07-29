import Link from "next/link";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  query: string;
  categoryId: string;
}

export function Pagination({
  currentPage,
  totalPages,
  query,
  categoryId,
}: PaginationProps) {
  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (categoryId) params.set("category", categoryId);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  };

  return (
    <nav className="mt-10 flex items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link
          href={buildHref(currentPage - 1)}
          className="rounded-lg border border-border px-4 py-2 text-sm text-gray-500 transition hover:border-brand hover:text-brand"
        >
          上一页
        </Link>
      )}
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <Link
          key={page}
          href={buildHref(page)}
          className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
            page === currentPage
              ? "border-brand bg-brand text-white"
              : "border-border text-gray-500 hover:border-brand hover:text-brand"
          }`}
        >
          {page}
        </Link>
      ))}
      {currentPage < totalPages && (
        <Link
          href={buildHref(currentPage + 1)}
          className="rounded-lg border border-border px-4 py-2 text-sm text-gray-500 transition hover:border-brand hover:text-brand"
        >
          下一页
        </Link>
      )}
    </nav>
  );
}
