import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <h1 className="text-6xl font-bold text-gray-200">404</h1>
      <p className="mt-4 text-gray-500">页面不存在</p>
      <Link href="/" className="mt-6 text-blue-600 hover:underline">
        返回首页
      </Link>
    </div>
  );
}
