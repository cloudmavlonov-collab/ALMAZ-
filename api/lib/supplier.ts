// Automatic delivery through a reseller "merchant" API (e.g. VSCgames).
// Disabled until SUPPLIER_API_KEY and SUPPLIER_PRODUCT_MAP are set in Render.
//   SUPPLIER_API_URL       default https://api.vscgames.com/freefire-merchant-topup
//   SUPPLIER_API_KEY       merchant key from the supplier (secret)
//   SUPPLIER_MERCHANT_NAME optional label, default "ALMAZ"
//   SUPPLIER_PRODUCT_MAP   JSON {"d100":"1","d310":"2",...}: our product id -> supplier productId
const DEFAULT_URL = "https://api.vscgames.com/freefire-merchant-topup";

function productMap(): Record<string, string> {
  try {
    const parsed = JSON.parse(process.env.SUPPLIER_PRODUCT_MAP ?? "{}");
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function supplierConfigured(): boolean {
  return Boolean(process.env.SUPPLIER_API_KEY) && Object.keys(productMap()).length > 0;
}

export function supplierProductId(productId: string): string | null {
  const v = productMap()[productId];
  return v ? String(v) : null;
}

export async function supplierTopUp(
  supplierId: string,
  playerId: string,
): Promise<{ ok: boolean; detail: string }> {
  const url = new URL(process.env.SUPPLIER_API_URL || DEFAULT_URL);
  url.searchParams.set("productId", supplierId);
  url.searchParams.set("playerID", playerId);
  url.searchParams.set("Merchantname", process.env.SUPPLIER_MERCHANT_NAME || "ALMAZ");
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { merchantkey: process.env.SUPPLIER_API_KEY ?? "" },
      signal: AbortSignal.timeout(30_000),
    });
    const text = (await res.text()).slice(0, 300);
    if (res.status === 402) return { ok: false, detail: "SUPPLIER_NO_BALANCE" };
    return { ok: res.ok, detail: res.ok ? "ok" : `SUPPLIER_HTTP_${res.status}: ${text}` };
  } catch (e) {
    return { ok: false, detail: `SUPPLIER_NETWORK: ${e instanceof Error ? e.message : "error"}` };
  }
}
