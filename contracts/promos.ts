export interface PromoRule {
  code: string;
  percent: number;
  maxDiscount?: number;
}

export const PROMO_RULES: PromoRule[] = [
  { code: "ALMAZ10", percent: 10, maxDiscount: 80 },
  { code: "FIRST5", percent: 5 },
];

export function normalizePromo(code: string | null | undefined): string {
  return (code ?? "").trim().toUpperCase();
}

export function findPromo(code: string | null | undefined): PromoRule | undefined {
  const normalized = normalizePromo(code);
  if (!normalized) return undefined;
  return PROMO_RULES.find((r) => r.code === normalized);
}

export function computeTotals(
  lines: { price: number; qty: number }[],
  promoCode?: string | null,
) {
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const subtotal = r2(lines.reduce((sum, l) => sum + l.price * l.qty, 0));
  const rule = findPromo(promoCode);
  const discount = rule
    ? Math.min(
        subtotal,
        rule.maxDiscount !== undefined
          ? Math.min(r2((subtotal * rule.percent) / 100), rule.maxDiscount)
          : r2((subtotal * rule.percent) / 100),
      )
    : 0;
  return {
    subtotal,
    discount,
    total: Math.max(0, r2(subtotal - discount)),
    promoCode: rule ? rule.code : null,
  };
}
