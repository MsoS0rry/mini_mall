import Link from "next/link";
import { auth } from "@/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function Header() {
  const session = await auth();
  const role = session?.user?.role;

  return (
    <header className="sticky top-0 z-50 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-blue-600">
          Mini Mall
        </Link>

        {/* 搜索 */}
        <form action="/" method="GET" className="flex-1 max-w-md mx-6">
          <input
            name="q"
            placeholder="搜索商品..."
            defaultValue=""
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </form>

        {/* 右侧导航 */}
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/cart" className="hover:text-blue-600">
            购物车
          </Link>

          {session?.user ? (
            <>
              <Link href="/orders" className="hover:text-blue-600">
                我的订单
              </Link>
              {role === "ADMIN" && (
                <Link href="/admin" className="hover:text-blue-600">
                  后台管理
                </Link>
              )}
              <span className="text-gray-400">{session.user.name}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/auth/login" className="hover:text-blue-600">
                登录
              </Link>
              <Link href="/auth/register" className="hover:text-blue-600">
                注册
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
