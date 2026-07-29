/**
 * 简易内存限流器 — 适用于单实例部署。
 * 生产环境建议替换为 Redis 方案（如 rate-limiter-flexible + Redis）。
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// 定期清理过期条目，防止内存泄漏
const CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 分钟
let lastCleanup = Date.now();

function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;
  for (const [key, entry] of store) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}

interface RateLimitConfig {
  windowMs: number; // 时间窗口（毫秒）
  maxAttempts: number; // 窗口内最大尝试次数
}

const DEFAULT_CONFIGS = {
  login: { windowMs: 15 * 60 * 1000, maxAttempts: 5 },       // 15 分钟内最多 5 次（email+ip 粒度）
  ipLogin: { windowMs: 15 * 60 * 1000, maxAttempts: 20 },     // 同 IP 全局上限（防多邮箱绕过）
  register: { windowMs: 60 * 60 * 1000, maxAttempts: 3 },     // 1 小时内最多 3 次（email+ip 粒度）
  ipRegister: { windowMs: 60 * 60 * 1000, maxAttempts: 10 },  // 同 IP 全局上限
} as const;

/**
 * 检查是否超出限流阈值。返回 `true` 表示允许通过。
 */
export function checkRateLimit(
  key: string,
  action: keyof typeof DEFAULT_CONFIGS = "login"
): { allowed: boolean; remaining: number; resetAt: Date } {
  cleanup();

  const config = DEFAULT_CONFIGS[action];
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + config.windowMs });
    return {
      allowed: true,
      remaining: config.maxAttempts - 1,
      resetAt: new Date(now + config.windowMs),
    };
  }

  entry.count++;
  if (entry.count > config.maxAttempts) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(entry.resetAt),
    };
  }

  return {
    allowed: true,
    remaining: config.maxAttempts - entry.count,
    resetAt: new Date(entry.resetAt),
  };
}

/**
 * 重置指定 key 的限流（登录成功后调用）
 */
export function resetRateLimit(key: string): void {
  store.delete(key);
}
