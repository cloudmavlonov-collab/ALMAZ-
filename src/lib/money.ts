// Prices can have diram: 8.95 → "8,95". Always two decimals, comma as in the shop.
export function money(n: number): string {
  return (Math.round(n * 100) / 100).toFixed(2).replace(".", ",");
}
