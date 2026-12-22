import { useEffect, useState, type FormEvent } from "react";
import { money } from "@/lib/money";
import { Check, Copy, Loader2, PackageSearch, XCircle } from "lucide-react";
import { ORDER_STATUS_LABELS, PAYMENT_METHODS, type OrderStatus } from "@contracts/catalog";
import { Modal } from "@/components/ui/Modal";
import { useShop } from "@/context/ShopContext";
import { trpc } from "@/providers/trpc";
import { cn } from "@/lib/utils";

export function TrackOrderModal() {
  const { trackOpen, setTrackOpen, trackCode, setTrackCode, t, tx, lang } = useShop();
  const [input, setInput] = useState(trackCode);
  const [submitted, setSubmitted] = useState(trackCode);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (trackOpen) {
      setInput(trackCode);
      setSubmitted(trackCode.trim().toUpperCase());
    }
  }, [trackOpen, trackCode]);

  const query = trpc.shop.trackOrder.useQuery(
    { code: submitted },
    {
      enabled: trackOpen && submitted.length >= 4,
      retry: false,
    },
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = input.trim().toUpperCase();
    setTrackCode(clean);
    setSubmitted(clean);
  };

  const order = query.data;
  const stepIndex = order
    ? order.status === "new"
      ? 0
      : order.status === "awaiting_payment"
        ? 1
        : order.status === "processing"
          ? 2
          : order.status === "completed"
            ? 3
            : -1
    : 0;

  return (
    <Modal
      open={trackOpen}
      onOpenChange={setTrackOpen}
      title={t.track.title}
      description={t.track.subtitle}
    >
      <form onSubmit={onSubmit} className="flex gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="track-code" className="sr-only">
            {t.track.codeLabel}
          </label>
          <input
            id="track-code"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder={t.track.placeholder}
            maxLength={20}
            className="min-h-12 w-full border border-line bg-obsidian px-3.5 font-mono text-base tracking-wider text-paper placeholder:text-ash/40 focus:border-crimson focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={input.trim().length < 4}
          className="chamfer-sm flex min-h-12 shrink-0 cursor-pointer items-center gap-2 bg-crimson px-4 text-xs font-semibold text-paper hover:bg-crimson-dark disabled:opacity-50 sm:px-5 sm:text-sm"
        >
          {query.isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageSearch className="h-4 w-4" />}
          <span className="hidden sm:inline">{t.track.submit}</span>
        </button>
      </form>

      <div className="mt-6">
        {submitted.length >= 4 && query.isLoading ? (
          <div className="space-y-3 border border-line bg-obsidian p-6">
            <div className="h-4 w-40 animate-pulse bg-iron" />
            <div className="h-3 w-full animate-pulse bg-iron" />
            <div className="h-3 w-2/3 animate-pulse bg-iron" />
          </div>
        ) : query.isError ? (
          <div className="border border-line bg-obsidian p-5" role="status">
            <div className="flex items-start gap-3">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
              <p className="text-sm leading-relaxed text-ash">
                {query.error?.message?.includes("ORDER_NOT_FOUND")
                  ? t.track.notFound
                  : t.track.error}
              </p>
            </div>
          </div>
        ) : order ? (
          <div className="space-y-5 border border-line bg-obsidian p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-ash">{order.code}</p>
                <p className="mt-0.5 font-mono text-[11px] text-ash/80">
                  {new Date(order.createdAt).toLocaleString(lang === "tg" ? "tg-TJ" : "ru-RU")}
                </p>
              </div>
              <span
                className={cn(
                  "chamfer-sm px-3 py-1.5 font-mono text-xs font-bold",
                  order.status === "completed"
                    ? "bg-gold text-obsidian"
                    : order.status === "cancelled"
                      ? "bg-iron text-ash line-through"
                      : order.status === "processing"
                        ? "bg-crimson text-paper"
                        : "bg-iron text-gold",
                )}
              >
                {ORDER_STATUS_LABELS[order.status as OrderStatus][lang]}
              </span>
            </div>

            {order.status === "cancelled" ? (
              <div className="border border-line bg-coal p-3 text-xs text-ash">
                {ORDER_STATUS_LABELS.cancelled[lang]}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {t.track.steps.map((label, i) => {
                  const done = i <= stepIndex;
                  return (
                    <div key={label} className="text-center">
                      <div
                        className={cn(
                          "mx-auto flex h-8 w-8 items-center justify-center rounded-full border font-mono text-xs font-bold",
                          done
                            ? "border-crimson bg-crimson text-paper"
                            : "border-line bg-coal text-ash",
                        )}
                      >
                        {done ? <Check className="h-4 w-4" /> : i + 1}
                      </div>
                      <p className={cn("mt-2 text-[10px] leading-tight sm:text-xs", done ? "text-paper" : "text-ash")}>
                        {label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {order.paymentInfo?.account && (order.status === "new" || order.status === "awaiting_payment") && (
              <div className="border border-crimson/60 bg-crimson/10 p-4">
                <p className="font-mono text-xs uppercase tracking-widest text-ash">
                  {t.checkout.payTitle}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="min-w-0 select-all break-all font-mono text-xl font-bold text-gold">
                    {order.paymentInfo.account}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        void navigator.clipboard?.writeText(order.paymentInfo.account);
                      } catch {
                        /* ignore */
                      }
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 2000);
                    }}
                    className="flex min-h-11 cursor-pointer items-center gap-2 border border-line bg-coal px-4 text-xs font-semibold text-paper hover:border-crimson"
                  >
                    {copied ? <Check className="h-4 w-4 text-gold" /> : <Copy className="h-4 w-4" />}
                    {copied ? t.common.copied : t.common.copy}
                  </button>
                </div>
                {order.paymentInfo.holder && (
                  <p className="mt-3 text-sm text-paper">
                    <span className="text-ash">{t.checkout.payHolder}: </span>
                    {order.paymentInfo.holder}
                  </p>
                )}
                <p className="mt-2 text-sm text-paper">
                  <span className="text-ash">{t.checkout.payAmount}: </span>
                  <span className="font-mono text-lg font-bold text-gold">
                    {money(order.total)} {t.currency}
                  </span>
                </p>
                {order.paymentInfo.note && (
                  <p className="mt-2 border-t border-line pt-2 text-xs text-paper">
                    <span className="text-ash">{t.checkout.payNote}: </span>
                    {order.paymentInfo.note}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2 border-t border-line pt-4 text-sm">
              {order.items.map((it) => (
                <div key={it.id} className="flex justify-between gap-3">
                  <span className="text-paper/90">
                    {tx({ ru: it.titleRu, tg: it.titleTg })} × {it.qty}
                  </span>
                  <span className="font-mono text-paper">{money(it.unitPrice * it.qty)} {t.currency}</span>
                </div>
              ))}
            </div>

            <div className="grid gap-2 border-t border-line pt-4 text-xs text-ash sm:grid-cols-2">
              {order.playerId && (
                <p>
                  {t.track.playerId}: <span className="font-mono font-bold text-paper">{order.playerId}</span>
                </p>
              )}
              <p>
                {t.track.payment}:{" "}
                <span className="text-paper">
                  {PAYMENT_METHODS.find((m) => m.id === order.paymentMethod)?.name ?? order.paymentMethod}
                </span>
              </p>
              <p className="sm:col-span-2 pt-1 text-sm font-bold text-paper">
                {t.track.total}: <span className="font-mono text-xl text-gold">{money(order.total)} {t.currency}</span>
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-ash">{t.track.formatHint}</p>
        )}
      </div>
    </Modal>
  );
}
