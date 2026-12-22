import { useRef, useState, useEffect } from "react";
import { money } from "@/lib/money";
import { CheckCircle2, Gem, Minus, Plus, ShieldCheck } from "lucide-react";
import { getProduct, type Product } from "@contracts/catalog";
import { Modal } from "@/components/ui/Modal";
import { BadgePill, GemIcon } from "@/components/Brand";
import { useShop } from "@/context/ShopContext";

export function ProductModal() {
  const { productModalId, setProductModalId, t, tx, addToCart, openCheckout } = useShop();
  const liveProduct = productModalId ? getProduct(productModalId) : undefined;
  const lastRef = useRef<Product | undefined>(liveProduct);
  if (liveProduct) lastRef.current = liveProduct;
  const product = liveProduct ?? lastRef.current;

  const [qty, setQty] = useState(1);
  useEffect(() => {
    if (productModalId) setQty(1);
  }, [productModalId]);

  if (!product) return null;

  const deliveryLabel = product.needsPlayerId
    ? t.productModal.deliveryId
    : t.productModal.deliveryContact;

  return (
    <Modal
      open={Boolean(productModalId)}
      onOpenChange={(v) => {
        if (!v) setProductModalId(null);
      }}
      title={tx(product.title)}
      description={deliveryLabel}
      wide
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden border border-line bg-iron">
          <img
            src={product.image}
            alt={tx(product.title)}
            width={1000}
            height={1000}
            style={{ objectPosition: product.imagePosition ?? "center center" }}
            className="h-full w-full object-cover"
          />
          {product.badge && (
            <div className="absolute left-3 top-3">
              <BadgePill kind={product.badge} text={t.badges[product.badge]} />
            </div>
          )}
          {product.amount && (
            <span className="chamfer-sm absolute bottom-3 left-3 bg-obsidian/90 px-3 py-1.5 font-mono text-base font-bold text-gold">
              {product.amount}
            </span>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-sm text-ash">{tx(product.subtitle)}</p>
          <p className="mt-4 text-sm leading-relaxed text-paper/90 sm:text-base">
            {tx(product.description)}
          </p>

          <div className="mt-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ash">
              {t.productModal.perksTitle}
            </p>
            <div className="mt-2.5">
              <PerksList product={product} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-ash">{t.productModal.qty}</span>
              <div className="flex items-center border border-line bg-obsidian">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label="−1"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center text-paper transition-colors hover:bg-iron disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center font-mono text-base font-bold text-paper">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="+1"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center text-paper transition-colors hover:bg-iron"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              {product.oldPrice && (
                <span className="font-mono text-sm text-ash line-through">{money(product.oldPrice * qty)}</span>
              )}
              <span className="font-mono text-3xl font-bold text-gold">{money(product.price * qty)}</span>
              <span className="font-mono text-sm text-paper">{t.currency}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-ash">
            {product.needsPlayerId ? (
              <Gem className="h-3.5 w-3.5 text-gold" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 text-gold" />
            )}
            <span>{deliveryLabel}</span>
          </div>

          <div className="mt-auto flex flex-col gap-2.5 pt-6 sm:flex-row">
            <button
              type="button"
              onClick={() => addToCart(product.id, qty, { openCart: true })}
              className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 border border-line bg-iron px-4 text-sm font-semibold text-paper transition-colors hover:border-crimson"
            >
              <GemIcon className="h-4 w-4 text-gold" />
              {t.productModal.add}
            </button>
            <button
              type="button"
              onClick={() => {
                addToCart(product.id, qty);
                openCheckout();
              }}
              className="chamfer-sm min-h-12 flex-1 cursor-pointer bg-crimson px-4 text-sm font-semibold text-paper transition-colors hover:bg-crimson-dark"
            >
              {t.productModal.buy}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function PerksList({ product }: { product: Product }) {
  const { lang } = useShop();
  return (
    <ul className="space-y-2">
      {product.perks[lang].map((perk) => (
        <li key={perk} className="flex items-start gap-2 text-sm text-paper/90">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <span>{perk}</span>
        </li>
      ))}
    </ul>
  );
}
