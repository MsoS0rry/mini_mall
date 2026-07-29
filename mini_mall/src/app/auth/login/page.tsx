"use client";

import { useActionState } from "react";
import { loginUser } from "@/lib/actions/auth";
import Link from "next/link";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginUser, null);

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-white p-8 shadow-sm">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-gray-800">登录</h1>
          <p className="mt-1 text-sm text-muted">欢迎回到 Mini Mall</p>
        </div>

        {state?.error && (
          <p className="rounded-xl bg-red-50 p-3 text-center text-sm text-red-500">
            {state.error}
          </p>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
              邮箱
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="mt-1.5 block w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
              密码
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="mt-1.5 block w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl py-3 text-sm font-bold text-white transition hover:shadow-lg disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, #e17055, #f08a73)" }}
          >
            {pending ? "登录中..." : "登录"}
          </button>
        </form>

        <p className="text-center text-sm text-muted">
          还没有账号？
          <Link href="/auth/register" className="ml-1 font-semibold text-brand hover:underline">
            去注册
          </Link>
        </p>
      </div>
    </div>
  );
}
