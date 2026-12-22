import { Gift, Plus } from "lucide-react";
import { CATEGORIES, PRODUCTS, type ProductCategory } from "@contracts/catalog";
import { useShop } from "@/context/ShopContext";
import { money } from "@/lib/money";
import { cn } from "@/lib/utils";

const NOTES: Record<ProductCategory, { ru: string; tg: string; warn?: boolean }> = {
  diamonds: {
    ru: "К каждому пакету — бонус +10% алмазов: чем больше пакет, тем больше подарок.",
    tg: "Ба ҳар бастаи алмос +10% бонус: ҳар қадар баста калон, туҳфа зиёд.",
  },
  vouchers: {
    ru: "Игра даёт ваучеры не каждому аккаунту. Перед покупкой проверьте в игре.",
    tg: "Бозӣ ваучерҳоро ба ҳамаи ҳисобҳо намедиҳад. Пеш аз харид дар бозӣ санҷед.",
    warn: true,
  },
  levelup: {
    ru: "Игра даёт это не каждому аккаунту. Перед покупкой проверьте в игре.",
    tg: "Бозӣ инро ба ҳар ҳисоб намедиҳад. Пеш аз харид дар бозӣ санҷед.",
    warn: true,
  },
};

export function Catalog() {
  const { t, tx, lang, catalogCategory, setCatalogCategory, addToCart, openCheckout, setProductModalId } =
    useShop();
  const active: ProductCategory = catalogCategory === "all" ? "diamonds" : catalogCategory;
  const list = PRODUCTS.filter((p) => p.category === active);
  const note = NOTES[active];

  return (
    <section id="shop" className="scroll-mt-24 bg-obsidian py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display-tight text-4xl font-bold text-paper sm:text-5xl">{t.catalog.title}</h2>
        <p className="mt-3 text-base text-ash">
          {lang === "tg" ? "Номиналро интихоб кунед" : "Выберите номинал"}
        </p>

        <div
          role="tablist"
          className="mt-6 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-coal p-1.5"
        >
          {CATEGORIES.map((cat) => {
            const on = cat.id === active;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setCatalogCategory(cat.id)}
                className={cn(
                  "min-h-12 cursor-pointer rounded-xl px-2 text-sm font-bold transition-colors sm:text-base",
                  on ? "bg-[#6c5cff] text-white shadow-lg" : "text-ash hover:text-paper",
                )}
              >
                {tx(cat.label)}
              </button>
            );
          })}
        </div>

        <p
          className={cn(
            "mt-5 flex items-start gap-2.5 text-sm font-medium sm:text-base",
            note.warn ? "text-gold" : "text-emerald-400",
          )}
        >
          <Gift className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{tx(note)}</span>
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {list.map((p) => {
            const bonus = p.amount?.includes("+") ? p.amount.split("+")[1].trim() : null;
            const base = p.amount?.split("+")[0].trim();
            return (
              <article
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-[#161a33] to-coal shadow-lg transition-all hover:-translate-y-0.5 hover:border-cyan-400/60 hover:shadow-cyan-500/10"
              >
                <button
                  type="button"
                  onClick={() => setProductModalId(p.id)}
                  aria-label={`${t.catalog.details}: ${tx(p.title)}`}
                  className="flex cursor-pointer flex-col items-center px-3 pt-4 text-center"
                >
                  <img
                    src={p.image}
                    alt={tx(p.title)}
                    width={200}
                    height={200}
                    loading="lazy"
                    className="h-32 w-32 rounded-xl object-contain sm:h-36 sm:w-36"
                  />
                  {p.category === "diamonds" ? (
                    <>
                      <span className="mt-3 font-display text-3xl font-bold text-paper">{base}</span>
                      {bonus && (
                        <span className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-emerald-400">
                          <Gift className="h-4 w-4" />+{bonus}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="mt-3 text-lg font-bold leading-tight text-paper">{tx(p.title)}</span>
                      {p.category === "vouchers" && (
                        <span className="mt-1 text-sm text-ash">{tx(p.subtitle)}</span>
                      )}
                    </>
                  )}
                  <span className="mt-2 whitespace-nowrap font-mono text-lg font-bold text-cyan-400 sm:text-2xl">
                    {money(p.price)} {t.currency}
                  </span>
                </button>
                <div className="mt-3 grid grid-cols-2 gap-2 p-3 pt-0">
                  <button
                    type="button"
                    onClick={() => addToCart(p.id, 1)}
                    aria-label={`${t.catalog.add}: ${tx(p.title)}`}
                    className="flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-lg border border-line bg-iron/70 text-xs font-semibold text-paper hover:border-[#6c5cff] sm:text-sm"
                  >
                    <Plus className="h-4 w-4" />
                    {t.catalog.add}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(p.id, 1);
                      openCheckout();
                    }}
                    className="min-h-11 cursor-pointer rounded-lg bg-[#6c5cff] text-xs font-semibold text-white hover:bg-[#5a49f0] sm:text-sm"
                  >
                    {t.catalog.buy}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
