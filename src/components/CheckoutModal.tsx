import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { money } from "@/lib/money";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  PackageSearch,
  ShieldCheck,
  Tag,
} from "lucide-react";
import {
  PAYMENT_METHODS,
  REGIONS,
  getProduct,
  type PaymentMethodId,
} from "@contracts/catalog";
import { Modal } from "@/components/ui/Modal";
import { useShop } from "@/context/ShopContext";
import { trpc } from "@/providers/trpc";
import { translateError } from "@/lib/i18n";
import { useAuth } from "@/hooks/useAuth";
import { GoogleButton } from "@/components/GoogleButton";
import { cn } from "@/lib/utils";

import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "../../api/router";

type RouterOutputs = inferRouterOutputs<AppRouter>;
type CreatedOrder = RouterOutputs["shop"]["createOrder"];

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      return true;
    } catch {
      return false;
    }
  }
}

export function CheckoutModal() {
  const {
    checkoutOpen,
    setCheckoutOpen,
    cart,
    subtotal,
    discount,
    total,
    appliedPromo,
    applyPromo,
    removePromo,
    clearCart,
    prefillPlayerId,
    setPrefillPlayerId,
    prefillRegion,
    setPrefillRegion,
    t,
    tx,
    setTrackOpen,
    setTrackCode,
  } = useShop();

  const createOrder = trpc.shop.createOrder.useMutation();
  const auth = useAuth();
  const loginRequired = !auth.user;
  const enabledMethods = trpc.shop.paymentMethods.useQuery(undefined, { staleTime: 30_000 });
  const availableMethods = PAYMENT_METHODS.filter(
    (m) => !enabledMethods.data || enabledMethods.data.includes(m.id),
  );
  const [contact, setContact] = useState("");
  const [payment, setPayment] = useState<PaymentMethodId>("alif");
  const [comment, setComment] = useState("");
  const [promoInput, setPromoInput] = useState(appliedPromo ?? "");
  const [promoMsg, setPromoMsg] = useState("");
  const [errors, setErrors] = useState<{ playerId?: string; contact?: string; form?: string }>({});
  const [created, setCreated] = useState<CreatedOrder | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedPay, setCopiedPay] = useState(false);

  const playerInputRef = useRef<HTMLInputElement>(null);
  const contactInputRef = useRef<HTMLInputElement>(null);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    setPromoInput(appliedPromo ?? "");
  }, [appliedPromo]);

  useEffect(() => {
    if (availableMethods.length > 0 && !availableMethods.some((m) => m.id === payment)) {
      setPayment(availableMethods[0].id);
    }
  }, [availableMethods, payment]);

  useEffect(() => {
    if (checkoutOpen && !prevOpenRef.current) {
      setErrors({});
      setPromoMsg("");
      if (cart.length > 0) setCreated(null);
    }
    prevOpenRef.current = checkoutOpen;
  }, [checkoutOpen, cart.length]);

  const needsPlayerId = useMemo(
    () => cart.some((item) => getProduct(item.productId)?.needsPlayerId),
    [cart],
  );

  const orderLines = useMemo(
    () =>
      cart.map((item) => ({
        item,
        product: getProduct(item.productId),
      })),
    [cart],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (loginRequired) {
      setErrors({ form: t.checkout.errors.LOGIN_REQUIRED });
      return;
    }

    const cleanPlayerId = prefillPlayerId.replace(/\s|-/g, "");
    if (needsPlayerId && !/^\d{6,12}$/.test(cleanPlayerId)) {
      setErrors({
        playerId: cleanPlayerId
          ? t.checkout.errors.PLAYER_ID_INVALID
          : t.checkout.errors.PLAYER_ID_REQUIRED,
      });
      playerInputRef.current?.focus();
      return;
    }

    const cleanContact = contact.trim();
    if (cleanContact.length < 4 || !/[\p{L}\d]{2,}/u.test(cleanContact)) {
      setErrors({ contact: t.checkout.errors.CONTACT_INVALID });
      contactInputRef.current?.focus();
      return;
    }

    try {
      const result = await createOrder.mutateAsync({
        items: cart.map((i) => ({ productId: i.productId, qty: i.qty })),
        playerId: cleanPlayerId || undefined,
        region: prefillRegion,
        contact: cleanContact,
        paymentMethod: payment,
        promoCode: appliedPromo ?? undefined,
        comment: comment.trim() || undefined,
      });
      setCreated(result);
      setPrefillPlayerId(cleanPlayerId);
      clearCart();
    } catch (err) {
      const msg = translateError(err, t);
      if (msg === t.checkout.errors.PLAYER_ID_INVALID || msg === t.checkout.errors.PLAYER_ID_REQUIRED) {
        setErrors({ playerId: msg });
        playerInputRef.current?.focus();
      } else if (msg === t.checkout.errors.CONTACT_INVALID) {
        setErrors({ contact: msg });
        contactInputRef.current?.focus();
      } else {
        setErrors({ form: msg });
      }
    }
  };

  const handleCopyCode = async () => {
    if (!created) return;
    if (await copyText(created.code)) {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleCopyOrder = async () => {
    if (!created) return;
    const lines = created.items.map(
      (it) => `• ${it.titleRu} — ${it.qty} × ${it.unitPrice} = ${it.qty * it.unitPrice} сом.`,
    );
    const text = [
      "ALMAZ FF SHOP — Заказ",
      `Код: ${created.code}`,
      ...lines,
      created.playerId ? `Player ID: ${created.playerId}` : "",
      `Способ оплаты: ${PAYMENT_METHODS.find((p) => p.id === created.paymentMethod)?.name ?? created.paymentMethod}`,
      `Итого: ${created.total} сом.`,
    ]
      .filter(Boolean)
      .join("\n");
    if (await copyText(text)) setCopiedCode(true);
  };

  return (
    <Modal
      open={checkoutOpen}
      onOpenChange={setCheckoutOpen}
      title={created ? t.checkout.successTitle : t.checkout.title}
      description={created ? undefined : t.checkout.subtitle}
      wide
    >
      {created ? (
        <div>
          <div className="flex items-start gap-4 border border-gold/40 bg-gold/10 p-4 sm:p-5">
            <CheckCircle2 className="mt-0.5 h-8 w-8 shrink-0 text-gold" />
            <div>
              <p className="text-sm leading-relaxed text-paper">
                {created.paymentInfo.account ? t.checkout.successTextPay : t.checkout.successText}
              </p>
              {!created.paymentInfo.account && (
                <p className="mt-2 text-xs text-gold">
                  {t.checkout.payInstruction[created.paymentMethod] ?? t.checkout.payInstruction.alif}
                </p>
              )}
            </div>
          </div>

          {created.paymentInfo.account && (
            <div className="mt-5 border border-crimson/60 bg-crimson/10 p-4 sm:p-5">
              <p className="font-mono text-xs uppercase tracking-widest text-ash">
                {t.checkout.payTitle} ·{" "}
                {PAYMENT_METHODS.find((m) => m.id === created.paymentMethod)?.name}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-ash">{t.checkout.payAccount}</p>
                  <p className="mt-1 select-all break-all font-mono text-xl font-bold text-gold sm:text-2xl">
                    {created.paymentInfo.account}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (await copyText(created.paymentInfo.account)) {
                      setCopiedPay(true);
                      window.setTimeout(() => setCopiedPay(false), 2000);
                    }
                  }}
                  className="flex min-h-11 cursor-pointer items-center gap-2 border border-line bg-coal px-4 text-xs font-semibold text-paper hover:border-crimson"
                >
                  {copiedPay ? <Check className="h-4 w-4 text-gold" /> : <Copy className="h-4 w-4" />}
                  {copiedPay ? t.common.copied : t.common.copy}
                </button>
              </div>
              {created.paymentInfo.holder && (
                <p className="mt-3 text-sm text-paper">
                  <span className="text-ash">{t.checkout.payHolder}: </span>
                  {created.paymentInfo.holder}
                </p>
              )}
              <p className="mt-2 text-sm text-paper">
                <span className="text-ash">{t.checkout.payAmount}: </span>
                <span className="font-mono text-lg font-bold text-gold">
                  {money(created.total)} {t.currency}
                </span>
              </p>
              {created.paymentInfo.note && (
                <p className="mt-2 border-t border-line pt-2 text-xs text-paper">
                  <span className="text-ash">{t.checkout.payNote}: </span>
                  {created.paymentInfo.note}
                </p>
              )}
              <p className="mt-3 text-xs text-gold">{t.checkout.payAfter}</p>
            </div>
          )}

          <div className="mt-5 border border-line bg-obsidian p-5 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-ash">
              {t.checkout.orderCode}
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tracking-wider text-gold sm:text-4xl">
              {created.code}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex min-h-11 cursor-pointer items-center gap-2 border border-line bg-coal px-4 text-xs font-semibold text-paper hover:border-crimson"
              >
                {copiedCode ? <Check className="h-4 w-4 text-gold" /> : <Copy className="h-4 w-4" />}
                {copiedCode ? t.common.copied : t.common.copy}
              </button>
              <button
                type="button"
                onClick={handleCopyOrder}
                className="min-h-11 cursor-pointer border border-line bg-coal px-4 text-xs font-semibold text-paper hover:border-crimson"
              >
                {t.checkout.copyOrder}
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-sm">
            {created.items.map((it) => (
              <div key={it.id} className="flex justify-between gap-4 text-paper/90">
                <span>
                  {tx({ ru: it.titleRu, tg: it.titleTg })} × {it.qty}
                </span>
                <span className="font-mono text-paper">{money(it.unitPrice * it.qty)} {t.currency}</span>
              </div>
            ))}
            {created.discount > 0 && (
              <div className="flex justify-between text-gold">
                <span>{t.cart.discount}</span>
                <span className="font-mono">−{money(created.discount)} {t.currency}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-paper">
              <span>{t.cart.total}</span>
              <span className="font-mono text-gold">{money(created.total)} {t.currency}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setTrackCode(created.code);
                setCheckoutOpen(false);
                setTrackOpen(true);
              }}
              className="chamfer-sm flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 bg-crimson px-5 text-sm font-semibold text-paper hover:bg-crimson-dark"
            >
              <PackageSearch className="h-4 w-4" />
              {t.checkout.trackBtn}
            </button>
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              className="min-h-12 flex-1 cursor-pointer border border-line bg-iron px-5 text-sm font-semibold text-paper hover:border-crimson"
            >
              {t.checkout.doneBtn}
            </button>
          </div>
        </div>
      ) : cart.length === 0 ? (
        <div className="py-8 text-center">
          <p className="font-display text-2xl font-bold uppercase text-paper">{t.cart.emptyTitle}</p>
          <button
            type="button"
            onClick={() => {
              setCheckoutOpen(false);
              document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="chamfer-sm mt-6 min-h-12 cursor-pointer bg-crimson px-6 text-sm font-semibold text-paper"
          >
            {t.cart.emptyCta}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="checkout-player-id" className="block text-xs font-semibold text-paper">
                {needsPlayerId ? t.checkout.playerId : t.checkout.playerIdOptional}
              </label>
              <input
                ref={playerInputRef}
                id="checkout-player-id"
                type="text"
                inputMode="numeric"
                value={prefillPlayerId}
                onChange={(e) => {
                  setPrefillPlayerId(e.target.value.replace(/[^\d]/g, "").slice(0, 12));
                  if (errors.playerId) setErrors((prev) => ({ ...prev, playerId: undefined }));
                }}
                placeholder={t.checkout.playerIdPlaceholder}
                aria-invalid={Boolean(errors.playerId)}
                className={cn(
                  "mt-2 min-h-12 w-full border bg-obsidian px-3.5 font-mono text-base tracking-wider text-paper placeholder:text-ash/45 focus:border-crimson focus:outline-none",
                  errors.playerId ? "border-crimson" : "border-line",
                )}
              />
              {errors.playerId && (
                <p role="alert" className="mt-1.5 text-xs text-ember">
                  {errors.playerId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-region" className="block text-xs font-semibold text-paper">
                {t.checkout.region}
              </label>
              <select
                id="checkout-region"
                value={prefillRegion}
                onChange={(e) => setPrefillRegion(e.target.value)}
                className="mt-2 min-h-12 w-full cursor-pointer border border-line bg-obsidian px-3 text-sm text-paper focus:border-crimson focus:outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r.code} value={r.code}>
                    {tx(r.label)}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-ash">{t.checkout.playerIdHint}</p>
            </div>
          </div>

          <div>
            <label htmlFor="checkout-contact" className="block text-xs font-semibold text-paper">
              {t.checkout.contact} *
            </label>
            <input
              ref={contactInputRef}
              id="checkout-contact"
              type="text"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
              }}
              maxLength={120}
              placeholder={t.checkout.contactPlaceholder}
              aria-invalid={Boolean(errors.contact)}
              className={cn(
                "mt-2 min-h-12 w-full border bg-obsidian px-3.5 text-sm text-paper placeholder:text-ash/45 focus:border-crimson focus:outline-none",
                errors.contact ? "border-crimson" : "border-line",
              )}
            />
            {errors.contact ? (
              <p role="alert" className="mt-1.5 text-xs text-ember">
                {errors.contact}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-ash">{t.checkout.contactHint}</p>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-paper">{t.checkout.payment}</p>
            <div role="radiogroup" aria-label={t.checkout.payment} className="mt-2 grid gap-2.5 sm:grid-cols-2">
              {availableMethods.map((method) => {
                const active = payment === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPayment(method.id)}
                    className={cn(
                      "flex min-h-16 flex-col justify-center border px-3 py-2.5 text-left transition-colors",
                      active
                        ? "border-crimson bg-crimson/15 ring-1 ring-crimson"
                        : "border-line bg-obsidian hover:border-ash/50",
                    )}
                  >
                    <span className="text-sm font-bold text-paper">{method.name}</span>
                    <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ash">
                      {tx(method.note)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="checkout-promo" className="block text-xs font-semibold text-paper">
                {t.checkout.promoLabel}
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="checkout-promo"
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value.toUpperCase());
                    setPromoMsg("");
                  }}
                  placeholder="ALMAZ10"
                  className="min-h-11 min-w-0 flex-1 border border-line bg-obsidian px-3 font-mono text-sm text-paper placeholder:text-ash/40 focus:border-crimson focus:outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await applyPromo(promoInput);
                    setPromoMsg(ok ? t.cart.promoApplied : t.cart.promoInvalid);
                  }}
                  className="min-h-11 shrink-0 cursor-pointer border border-line bg-iron px-3 text-xs font-semibold text-paper hover:border-crimson"
                >
                  {t.cart.promoApply}
                </button>
                {appliedPromo && (
                  <button
                    type="button"
                    onClick={() => {
                      removePromo();
                      setPromoInput("");
                      setPromoMsg("");
                    }}
                    aria-label={t.cart.promoRemove}
                    className="min-h-11 cursor-pointer border border-line bg-iron px-3 text-xs text-ash hover:text-paper"
                  >
                    ✕
                  </button>
                )}
              </div>
              {promoMsg && (
                <p className={cn("mt-1.5 flex items-center gap-1 text-xs", appliedPromo ? "text-gold" : "text-ember")}>
                  {appliedPromo && <Tag className="h-3 w-3" />}
                  {promoMsg}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-comment" className="block text-xs font-semibold text-paper">
                {t.checkout.comment}
              </label>
              <input
                id="checkout-comment"
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={400}
                placeholder={t.checkout.commentPlaceholder}
                className="mt-2 min-h-11 w-full border border-line bg-obsidian px-3 text-xs text-paper placeholder:text-ash/40 focus:border-crimson focus:outline-none"
              />
            </div>
          </div>

          {/* Order summary */}
          <div className="border border-line bg-obsidian p-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ash">
              {t.checkout.summary}
            </p>
            <div className="mt-3 space-y-1.5 text-sm">
              {orderLines.map(({ item, product }) =>
                product ? (
                  <div key={item.productId} className="flex justify-between gap-3 text-paper/90">
                    <span>
                      {tx(product.title)} × {item.qty}
                    </span>
                    <span className="font-mono">{money(product.price * item.qty)} {t.currency}</span>
                  </div>
                ) : null,
              )}
              <div className="flex justify-between border-t border-line pt-2 text-xs text-ash">
                <span>{t.cart.subtotal}</span>
                <span className="font-mono">{money(subtotal)} {t.currency}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-xs text-gold">
                  <span>{t.cart.discount}</span>
                  <span className="font-mono">−{money(discount)} {t.currency}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-1 text-base font-bold text-paper">
                <span>{t.cart.total}</span>
                <span className="font-mono text-2xl text-gold">
                  {money(total)} <span className="text-xs font-normal text-ash">{t.currency}</span>
                </span>
              </div>
            </div>
          </div>

          {loginRequired && (
            <div className="border border-gold/40 bg-gold/10 p-4 text-center">
              <p className="font-display text-lg font-bold uppercase text-paper">{t.checkout.loginTitle}</p>
              <p className="mt-1 mb-3 text-xs text-ash">{t.checkout.loginText}</p>
              <GoogleButton />
            </div>
          )}

          {errors.form && (
            <p role="alert" className="border border-crimson/60 bg-crimson/10 p-3 text-xs text-paper">
              {errors.form}
            </p>
          )}

          <div className="flex items-start gap-2 text-xs text-ash">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <p>{t.checkout.note}</p>
          </div>

          <button
            type="submit"
            disabled={createOrder.isPending || loginRequired}
            className="chamfer flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 bg-crimson px-6 font-display text-lg font-semibold uppercase tracking-wide text-paper transition-colors hover:bg-crimson-dark disabled:cursor-wait disabled:opacity-60"
          >
            {createOrder.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {createOrder.isPending ? t.checkout.submitting : t.checkout.submit}
          </button>
        </form>
      )}
    </Modal>
  );
}
