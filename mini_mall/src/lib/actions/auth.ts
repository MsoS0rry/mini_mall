"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";

interface AuthState {
  error?: string;
  success?: boolean;
}

async function getClientIp(): Promise<string> {
  // Server Actions 中获取客户端 IP
  const headersList = await headers();
  return (
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headersList.get("x-real-ip") ||
    "unknown"
  );
}

export async function registerUser(
  _prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!name || !email || !password) {
    return { error: "所有字段都是必填的" };
  }

  // 注册限流（双 key：email+ip 防误伤，纯 ip 防绕过）
  const ip = await getClientIp();
  const emailIpKey = `register:${email}:${ip}`;
  const ipKey = `register:ip:${ip}`;
  if (!checkRateLimit(emailIpKey, "register").allowed) {
    return { error: "注册请求过于频繁，请稍后再试" };
  }
  if (!checkRateLimit(ipKey, "ipRegister").allowed) {
    return { error: "注册请求过于频繁，请稍后再试" };
  }

  // 密码复杂度校验
  if (password.length < 8) {
    return { error: "密码至少 8 位" };
  }
  if (password.length > 128) {
    return { error: "密码不能超过 128 位" };
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return { error: "密码需包含大写和小写字母" };
  }
  if (!/[0-9]/.test(password)) {
    return { error: "密码需包含至少一个数字" };
  }

  if (password !== confirmPassword) {
    return { error: "两次密码不一致" };
  }

  // 简单邮箱格式校验
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "邮箱格式不正确" };
  }
  if (name.length > 50) {
    return { error: "用户名不能超过 50 个字符" };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "该邮箱已被注册" };
  }

  const hashed = await hashPassword(password);
  await prisma.user.create({
    data: { name, email, password: hashed },
  });

  return { success: true };
}

export async function loginUser(
  _prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "邮箱和密码不能为空" };
  }

  // 登录限流（双 key：email+ip 防误伤，纯 ip 防绕过）
  const ip = await getClientIp();
  const emailIpKey = `login:${email}:${ip}`;
  const ipKey = `login:ip:${ip}`;
  if (!checkRateLimit(emailIpKey, "login").allowed) {
    return { error: "登录尝试过于频繁，请 15 分钟后再试" };
  }
  if (!checkRateLimit(ipKey, "ipLogin").allowed) {
    return { error: "登录尝试过于频繁，请 15 分钟后再试" };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/",
    });
    // 登录成功，重置 email+ip 粒度限流（保留 IP 级别限流防滥用）
    resetRateLimit(emailIpKey);
    return {}; // unreachable — signIn throws NEXT_REDIRECT on success
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "邮箱或密码错误" };
    }
    throw error;
  }
}
