import { useEffect, useState } from "react";
import { money } from "@/lib/money";
import { Loader2, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { getProduct } from "@contracts/catalog";
import { Drawer } from "@/components/ui/Modal";
import { useShop } from "@/context/ShopContext";

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cart,
    removeFromCart,
    setQty,
    clearCart,
    cartCount,
    subtotal,
    discount,
    total,
    appliedPromo,
    applyPromo,
    removePromo,
    t,
    tx,
    openCheckout,
  } = useShop();

  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);

  useEffect(() => {
    setPromoInput(appliedPromo ?? "");
    setPromoError("");
  }, [appliedPromo, cartOpen]);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    setPromoError("");
    const ok = await applyPromo(promoInput);
    setPromoLoading(false);
    if (!ok) setPromoError(t.cart.promoInvalid);
  };

  return (
    <Drawer
      open={cartOpen}
      onOpenChange={setCartOpen}
      title={`${t.cart.title} · ${cartCount}`}
    >
      {cart.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <span className="chamfer flex h-16 w-16 items-center justify-center bg-iron">
            <ShoppingBag className="h-7 w-7 text-gold" />
          </span>
          <h3 className="mt-5 font-display text-2xl font-bold uppercase text-paper">
            {t.cart.emptyTitle}
          </h3>
          <p className="mt-2 max-w-xs text-sm text-ash">{t.cart.emptyDesc}</p>
          <button
            type="button"
            onClick={() => {
              setCartOpen(false);
              document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="chamfer-sm mt-7 min-h-12 cursor-pointer bg-crimson px-6 text-sm font-semibold text-paper transition-colors hover:bg-crimson-dark"
          >
            {t.cart.emptyCta}
          </button>
        </div>
      ) : (
        <>
          <div className="flex-1 divide-y divide-line overflow-y-auto px-5">
            {cart.map((item) => {
              const product = getProduct(item.productId);
              if (!product) return null;
              return (
                <div key={item.productId} className="flex gap-3.5 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      setTimeout(() => {
                        document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
                      }, 100);
                    }}
                    className="h-20 w-20 shrink-0 cursor-pointer overflow-hidden border border-line bg-iron"
                    aria-label={tx(product.title)}
                  >
                    <img
                      src={product.image}
                      alt={tx(product.title)}
                      width={120}
                      height={120}
                      className="h-full w-full object-cover"
                    />
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-lg font-bold uppercase leading-tight text-paper">
                        {tx(product.title)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={`${t.cart.remove}: ${tx(product.title)}`}
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-ash transition-colors hover:text-ember"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="font-mono text-xs text-ash">
                      {money(product.price)} {t.currency}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center border border-line bg-obsidian">
                        <button
                          type="button"
                          onClick={() => setQty(item.productId, item.qty - 1)}
                          aria-label="−1"
                          className="flex h-11 w-11 cursor-pointer items-center justify-center text-paper hover:bg-iron"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center font-mono text-sm font-bold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(item.productId, item.qty + 1)}
                          aria-label="+1"
                          className="flex h-11 w-11 cursor-pointer items-center justify-center text-paper hover:bg-iron"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-base font-bold text-gold">
                        {money(product.price * item.qty)} {t.currency}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="py-3 text-left">
              <button
                type="button"
                onClick={clearCart}
                className="min-h-11 cursor-pointer text-xs font-medium text-ash underline underline-offset-4 hover:text-ember"
              >
                {t.cart.clear}
              </button>
            </div>
          </div>

          <div className="border-t border-line bg-obsidian px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {appliedPromo ? (
              <div className="flex items-center justify-between gap-2 border border-gold/50 bg-gold/10 px-3 py-2">
                <span className="flex items-center gap-2 font-mono text-xs font-bold text-gold">
                  <Tag className="h-3.5 w-3.5" />
                  {appliedPromo} — {t.cart.promoApplied}
                </span>
                <button
                  type="button"
                  onClick={removePromo}
                  aria-label={t.cart.promoRemove}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center text-gold hover:text-paper"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div>
                <label htmlFor="cart-promo" className="sr-only">
                  {t.cart.promoLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="cart-promo"
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      if (promoError) setPromoError("");
                    }}
                    placeholder={t.cart.promoPlaceholder}
                    className="min-h-11 min-w-0 flex-1 border border-line bg-coal px-3 font-mono text-sm text-paper placeholder:text-ash/45 focus:border-crimson focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={promoLoading || !promoInput.trim()}
                    className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 border border-line bg-iron px-3 text-xs font-semibold text-paper transition-colors hover:border-crimson disabled:opacity-50"
                  >
                    {promoLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {t.cart.promoApply}
                  </button>
                </div>
                {promoError && (
                  <p className="mt-1.5 text-xs text-ember" role="alert">
                    {promoError}
                  </p>
                )}
              </div>
            )}

            <div className="mt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-ash">
                <span>{t.cart.subtotal}</span>
                <span className="font-mono text-paper">
                  {money(subtotal)} {t.currency}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-gold">
                  <span>{t.cart.discount}</span>
                  <span className="font-mono">−{money(discount)} {t.currency}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-1 text-base font-bold text-paper">
                <span>{t.cart.total}</span>
                <span className="font-mono text-2xl text-gold">
                  {money(total)} <span className="text-xs font-medium text-ash">{t.currency}</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={openCheckout}
              className="chamfer mt-4 flex min-h-14 w-full cursor-pointer items-center justify-center bg-crimson px-6 py-3 font-display text-lg font-semibold uppercase tracking-wide text-paper transition-colors hover:bg-crimson-dark"
            >
              {t.cart.checkout}
            </button>
          </div>
        </>
      )}
    </Drawer>
  );
}
