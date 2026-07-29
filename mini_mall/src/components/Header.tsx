import Link from "next/link";
import { auth } from "@/auth";
import { LogoutButton } from "@/components/LogoutButton";

export async function Header() {
  const session = await auth();
  const role = session?.user?.role;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-6">
        <Link href="/" className="text-xl font-extrabold tracking-tight">
          <span className="text-brand">Mini</span>
          <span className="text-gray-800">Mall</span>
        </Link>

        <form action="/" method="GET" className="flex-1 max-w-md mx-6">
          <input
            name="q"
            placeholder="搜索商品..."
            defaultValue=""
            className="w-full rounded-full border-border bg-surface px-4 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </form>

        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link href="/cart" className="text-gray-600 transition hover:text-brand">
            购物车
          </Link>

          {session?.user ? (
            <>
              <Link href="/orders" className="text-gray-600 transition hover:text-brand">
                我的订单
              </Link>
              {role === "ADMIN" && (
                <Link href="/admin" className="text-gray-600 transition hover:text-brand">
                  后台管理
                </Link>
              )}
              <span className="text-muted">{session.user.name}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/auth/login" className="text-gray-600 transition hover:text-brand">
                登录
              </Link>
              <Link
                href="/auth/register"
                className="rounded-full bg-brand px-4 py-1.5 text-white transition hover:bg-brand-dark"
              >
                注册
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
