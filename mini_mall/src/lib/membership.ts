export type MembershipLevel = 0 | 1 | 2 | 3;

const LEVEL_CONFIG: {
  level: MembershipLevel;
  label: string;
  minSpent: number;
  discount: number; // 1 = 原价, 0.98 = 9.8折
}[] = [
  { level: 3, label: "心悦3级", minSpent: 800000, discount: 0.9 },
  { level: 2, label: "心悦2级", minSpent: 80000, discount: 0.95 },
  { level: 1, label: "心悦1级", minSpent: 8000, discount: 0.98 },
  { level: 0, label: "普通会员", minSpent: 0, discount: 1 },
];

export function getMembershipLevel(totalSpent: number): MembershipLevel {
  for (const config of LEVEL_CONFIG) {
    if (totalSpent >= config.minSpent) {
      return config.level;
    }
  }
  return 0;
}

export function getDiscountRate(level: MembershipLevel): number {
  return LEVEL_CONFIG.find((c) => c.level === level)?.discount ?? 1;
}

export function getLevelLabel(level: MembershipLevel): string {
  return LEVEL_CONFIG.find((c) => c.level === level)?.label ?? "普通会员";
}

export function applyDiscount(amount: number, level: MembershipLevel): number {
  const rate = getDiscountRate(level);
  return Math.round(amount * rate * 100) / 100;
}
