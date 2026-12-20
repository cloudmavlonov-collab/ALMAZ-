import { useMemo, useState } from "react";
import { ArrowUpRight, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import {
  CATEGORIES,
  PRODUCTS,
  type CategoryFilter,
  type Product,
} from "@contracts/catalog";
import { useShop } from "@/context/ShopContext";
import { BadgePill, GemIcon } from "@/components/Brand";
import { cn } from "@/lib/utils";

type SortMode = "popular" | "asc" | "desc";

export function Catalog() {
  const {
    t,
    tx,
    catalogCategory,
    setCatalogCategory,
    addToCart,
    openCheckout,
    setProductModalId,
  } = useShop();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("popular");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (catalogCategory !== "all" && p.category !== catalogCategory) return false;
      if (!q) return true;
      const hay = `${p.title.ru} ${p.title.tg} ${p.subtitle.ru} ${p.subtitle.tg} ${p.id}`.toLowerCase();
      return hay.includes(q);
    });
    const sorted = [...list];
    if (sort === "asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "desc") sorted.sort((a, b) => b.price - a.price);
    else sorted.sort((a, b) => b.popularity - a.popularity);
    return sorted;
  }, [catalogCategory, query, sort]);

  const isFeaturedMode = catalogCategory === "all" && query.trim() === "" && sort === "popular";

  const quickBuy = (p: Product) => {
    addToCart(p.id, 1);
    openCheckout();
  };

  return (
    <section id="shop" className="scroll-mt-24 bg-obsidian py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display-tight text-4xl font-bold text-paper sm:text-5xl">
              {t.catalog.title}
            </h2>
            <p className="mt-3 max-w-xl text-base text-ash">{t.catalog.subtitle}</p>
          </div>
          <div className="font-mono text-sm text-ash">
            <span className="font-bold text-gold">{filtered.length}</span> {t.catalog.found}
          </div>
        </div>

        {/* Category pills */}
        <div
          role="tablist"
          aria-label={t.catalog.title}
          className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {CATEGORIES.map((cat) => {
            const active = catalogCategory === cat.id;
            const count =
              cat.id === "all"
                ? PRODUCTS.length
                : PRODUCTS.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCatalogCategory(cat.id as CategoryFilter)}
                className={cn(
                  "flex min-h-11 shrink-0 cursor-pointer items-center gap-2 border px-4 text-sm font-semibold transition-colors",
                  active
                    ? "border-crimson bg-crimson text-paper"
                    : "border-line bg-coal text-ash hover:border-ash/50 hover:text-paper",
                )}
              >
                {tx(cat.label)}
                <span
                  className={cn(
                    "font-mono text-xs",
                    active ? "text-paper/80" : "text-ash/70",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + sort */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
            <label htmlFor="catalog-search" className="sr-only">
              {t.catalog.searchPlaceholder}
            </label>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.catalog.searchPlaceholder}
              className="min-h-12 w-full border border-line bg-coal pl-11 pr-11 text-sm text-paper placeholder:text-ash/60 focus:border-crimson focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t.common.close}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center text-ash hover:text-paper"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="relative sm:w-64">
            <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
            <label htmlFor="catalog-sort" className="sr-only">
              {t.catalog.sortPopular}
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="min-h-12 w-full cursor-pointer border border-line bg-coal pl-11 pr-4 text-sm text-paper focus:border-crimson focus:outline-none"
            >
              <option value="popular">{t.catalog.sortPopular}</option>
              <option value="asc">{t.catalog.sortAsc}</option>
              <option value="desc">{t.catalog.sortDesc}</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center border border-dashed border-line bg-coal/40 px-6 py-16 text-center">
            <GemIcon className="h-10 w-10 text-line" />
            <h3 className="mt-4 font-display text-2xl font-bold uppercase text-paper">
              {t.catalog.emptyTitle}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-ash">{t.catalog.emptyDesc}</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCatalogCategory("all");
              }}
              className="mt-6 min-h-11 cursor-pointer border border-line bg-iron px-5 text-sm font-semibold text-paper transition-colors hover:border-crimson"
            >
              {t.catalog.reset}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => {
              const isWide = isFeaturedMode && Boolean(p.featured);
              const discountPct =
                p.oldPrice && p.oldPrice > p.price
                  ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)
                  : null;

              if (isWide) {
                return (
                  <article
                    key={p.id}
                    className="group relative grid overflow-hidden border border-crimson/60 bg-coal sm:col-span-2 sm:grid-cols-5 lg:col-span-2"
                  >
                    <button
                      type="button"
                      onClick={() => setProductModalId(p.id)}
                      aria-label={`${t.catalog.details}: ${tx(p.title)}`}
                      className="relative min-h-56 w-full cursor-pointer overflow-hidden bg-iron text-left sm:col-span-3 sm:min-h-full"
                    >
                      <img
                        src={p.image}
                        alt={tx(p.title)}
                        width={1000}
                        height={1000}
                        loading="lazy"
                        className="card-zoom absolute inset-0 h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-coal/80 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-coal/60" />
                      <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                        {p.badge && <BadgePill kind={p.badge} text={t.badges[p.badge]} />}
                        {discountPct && (
                          <span className="chamfer-sm bg-gold px-2.5 py-1 font-mono text-xs font-bold text-obsidian">
                            -{discountPct}%
                          </span>
                        )}
                      </div>
                    </button>
                    <div className="flex flex-col p-5 sm:col-span-2 sm:p-6">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-gold">
                        <GemIcon className="h-3.5 w-3.5 text-gold" />
                        {p.amount}
                      </span>
                      <button
                        type="button"
                        onClick={() => setProductModalId(p.id)}
                        className="mt-2 cursor-pointer text-left font-display text-3xl font-bold uppercase leading-tight text-paper transition-colors hover:text-ember"
                      >
                        {tx(p.title)}
                      </button>
                      <p className="mt-2 text-sm text-ash">{tx(p.subtitle)}</p>
                      <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ash/85">
                        {tx(p.description)}
                      </p>
                      <div className="mt-5 flex items-baseline gap-2">
                        {p.oldPrice && (
                          <span className="font-mono text-sm text-ash line-through">{p.oldPrice}</span>
                        )}
                        <span className="font-mono text-3xl font-bold text-gold">{p.price}</span>
                        <span className="font-mono text-sm font-semibold text-paper">{t.currency}</span>
                      </div>
                      <div className="mt-5 flex flex-col gap-2 sm:mt-auto sm:pt-5">
                        <button
                          type="button"
                          onClick={() => quickBuy(p)}
                          className="chamfer-sm flex min-h-11 cursor-pointer items-center justify-center gap-2 bg-crimson px-4 text-sm font-semibold text-paper transition-colors hover:bg-crimson-dark"
                        >
                          {t.catalog.buy}
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(p.id, 1)}
                          className="flex min-h-11 cursor-pointer items-center justify-center gap-2 border border-line bg-iron text-sm font-medium text-paper transition-colors hover:border-crimson"
                        >
                          <Plus className="h-4 w-4" />
                          {t.catalog.add}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={p.id}
                  className="group flex flex-col overflow-hidden border border-line bg-coal transition-colors hover:border-ash/50"
                >
                  <button
                    type="button"
                    onClick={() => setProductModalId(p.id)}
                    aria-label={`${t.catalog.details}: ${tx(p.title)}`}
                    className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-iron text-left"
                  >
                    <img
                      src={p.image}
                      alt={tx(p.title)}
                      width={1000}
                      height={1000}
                      loading="lazy"
                      style={{ objectPosition: p.imagePosition ?? "center center" }}
                      className="card-zoom h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-coal via-coal/15 to-transparent" />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {p.badge && <BadgePill kind={p.badge} text={t.badges[p.badge]} />}
                      {discountPct && (
                        <span className="chamfer-sm bg-gold px-2 py-1 font-mono text-[11px] font-bold text-obsidian">
                          -{discountPct}%
                        </span>
                      )}
                    </div>
                    {p.amount && (
                      <span className="chamfer-sm absolute bottom-3 right-3 bg-obsidian/90 px-2.5 py-1 font-mono text-sm font-bold text-gold">
                        {p.amount}
                      </span>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <button
                      type="button"
                      onClick={() => setProductModalId(p.id)}
                      className="cursor-pointer text-left font-display text-2xl font-bold uppercase leading-tight text-paper transition-colors hover:text-ember"
                    >
                      {tx(p.title)}
                    </button>
                    <p className="mt-1.5 text-xs leading-relaxed text-ash sm:text-sm">
                      {tx(p.subtitle)}
                    </p>

                    <div className="mt-4 flex items-baseline gap-2 pt-1">
                      <span className="font-mono text-2xl font-bold text-paper">{p.price}</span>
                      <span className="font-mono text-xs font-semibold text-gold">{t.currency}</span>
                      {p.oldPrice && (
                        <span className="font-mono text-xs text-ash line-through">{p.oldPrice}</span>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(p.id, 1)}
                        aria-label={`${t.catalog.add}: ${tx(p.title)}`}
                        className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 border border-line bg-iron/70 px-2 text-xs font-semibold text-paper transition-colors hover:border-crimson hover:text-gold sm:text-sm"
                      >
                        <Plus className="h-4 w-4 shrink-0" />
                        <span>{t.catalog.add}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => quickBuy(p)}
                        className="chamfer-sm flex min-h-11 cursor-pointer items-center justify-center bg-crimson px-2 text-xs font-semibold text-paper transition-colors hover:bg-crimson-dark sm:text-sm"
                      >
                        {t.catalog.buy}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
