import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck, Wallet, Zap } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { cn } from "@/lib/utils";
import { GemIcon } from "@/components/Brand";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export function Hero() {
  const { t, addToCart, applyPromo, setCatalogCategory, lang } = useShop();
  const slides = t.hero.slides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    setIndex(0);
  }, [lang]);

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(next, 6500);
    return () => window.clearInterval(timer);
  }, [next, paused]);

  const slide = slides[index] ?? slides[0];

  const handlePrimary = () => {
    if (index === 0) {
      scrollToId("topup");
    } else if (index === 1) {
      addToCart("d310", 1, { openCart: true });
    } else {
      void applyPromo("ALMAZ10").then(() => {
        setCatalogCategory("all");
        scrollToId("shop");
      });
    }
  };

  const handleSecondary = () => {
    if (index === 2) {
      scrollToId("how");
    } else {
      setCatalogCategory(index === 1 ? "diamonds" : "all");
      scrollToId("shop");
    }
  };

  const trustIcons = [ShieldCheck, Zap, Wallet];

  return (
    <>
      <section
        aria-label="ALMAZ FF SHOP"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          if (Math.abs(delta) > 50) {
            if (delta < 0) next();
            else prev();
          }
          touchStartX.current = null;
        }}
        className="theme-dark relative isolate overflow-hidden bg-obsidian pt-20 text-paper"
      >
        <div className="pointer-events-none absolute inset-0 -z-10">
          <img
            src="/images/hero-arena.webp"
            alt=""
            width={1920}
            height={1080}
            fetchPriority="high"
            className="h-full w-full object-cover object-right opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/90 to-obsidian/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/70" />
          <div className="tactical-grid absolute inset-0" />
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pb-16 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 border border-line bg-coal/90 px-3 py-2 font-mono text-xs font-medium tracking-wider text-paper">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-ember" />
                </span>
                {t.hero.onlineBadge}
              </div>

              <p
                key={`tag-${index}`}
                className="mt-6 inline-block bg-gold/15 px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-gold"
              >
                {slide.tag}
              </p>

              <h1
                key={`h1-${index}-${lang}`}
                className="font-display-tight mt-3 text-[clamp(3.1rem,11vw,7rem)] font-bold text-paper"
              >
                {slide.lines.map((line, i) => (
                  <span key={i} className="mask-line">
                    <span
                      style={{ animationDelay: `${i * 80}ms` }}
                      className={cn(i === slide.lines.length - 1 && "text-ember")}
                    >
                      {line}
                    </span>
                  </span>
                ))}
              </h1>

              <p className="hero-enter mt-6 max-w-xl text-base leading-relaxed text-ash sm:text-lg">
                {slide.subtitle}
              </p>

              <div className="hero-enter mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={handlePrimary}
                  className="chamfer inline-flex min-h-14 cursor-pointer items-center justify-center gap-3 bg-crimson px-7 font-display text-lg font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-crimson-dark active:scale-[0.99]"
                >
                  {slide.cta}
                  <ArrowRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleSecondary}
                  className="chamfer inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 border border-line bg-coal/80 px-6 font-display text-lg font-semibold uppercase tracking-wider text-paper transition-colors hover:border-ash hover:bg-iron"
                >
                  {slide.secondary}
                </button>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-3 sm:gap-6">
                {t.hero.trust.map((item, i) => {
                  const Icon = trustIcons[i] ?? ShieldCheck;
                  return (
                    <div key={item.title} className="flex items-start gap-3">
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                      <div>
                        <p className="text-sm font-semibold text-paper">{item.title}</p>
                        <p className="text-xs text-ash">{item.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative lg:col-span-5">
              <div className="relative mx-auto flex h-64 w-full max-w-md items-center justify-center sm:h-80 lg:h-[430px]">
                <svg
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-50"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="158"
                    fill="none"
                    stroke="#d40027"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="180"
                    fill="none"
                    stroke="#f2b138"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                  />
                  <polygon
                    points="200,12 388,118 388,282 200,388 12,282 12,118"
                    fill="none"
                    stroke="#ffffff"
                    strokeOpacity="0.12"
                    strokeWidth="1"
                  />
                </svg>
                <div className="pointer-events-none absolute inset-12 rounded-full bg-crimson/25 blur-3xl" />
                <img
                  key={`crystal-${index}`}
                  src="/images/hero-crystal.webp"
                  alt="ALMAZ — рубиновые алмазы Free Fire"
                  width={900}
                  height={900}
                  className="float-crystal relative z-10 h-full w-auto max-w-full object-contain drop-shadow-[0_20px_60px_rgba(212,0,39,0.45)]"
                />

                <div className="chamfer-sm absolute left-0 top-4 z-20 border border-line bg-obsidian/90 px-3 py-2 backdrop-blur-sm sm:left-2 sm:top-10">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ash">
                    {t.hero.promoHint}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      void applyPromo("ALMAZ10");
                    }}
                    className="cursor-pointer font-mono text-base font-bold tracking-wider text-gold hover:underline"
                    title={t.catalog.title}
                  >
                    ALMAZ10
                  </button>
                </div>

                <div className="chamfer-sm absolute bottom-4 right-0 z-20 border border-crimson bg-crimson px-4 py-2.5 text-paper sm:bottom-10 sm:right-2">
                  <p className="font-mono text-[10px] uppercase tracking-widest opacity-90">
                    {t.topup.totalLabel}
                  </p>
                  <p className="font-display text-2xl font-bold leading-none">
                    10 <span className="text-base">{t.currency}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-line/60 pt-5">
            <div className="flex items-center gap-3" role="group" aria-label="Слайды баннера">
              {slides.map((s, i) => (
                <button
                  key={s.lines[0]}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Слайд ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  className="group flex h-11 cursor-pointer items-center"
                >
                  <span
                    className={cn(
                      "pill-dot block h-[5px] rounded-full",
                      i === index
                        ? "w-14 bg-ember"
                        : "w-3 bg-paper/25 group-hover:bg-paper/50",
                    )}
                  />
                </button>
              ))}
              <span className="ml-2 font-mono text-xs text-ash">
                0{index + 1} / 0{slides.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Предыдущий слайд"
                className="flex h-11 w-11 cursor-pointer items-center justify-center border border-line bg-coal/80 text-paper transition-colors hover:border-crimson hover:bg-crimson"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Следующий слайд"
                className="flex h-11 w-11 cursor-pointer items-center justify-center border border-line bg-coal/80 text-paper transition-colors hover:border-crimson hover:bg-crimson"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-crimson-dark bg-crimson py-3 text-paper">
        <div className="marquee-track">
          {[0, 1].map((half) => (
            <div key={half} aria-hidden={half === 1} className="flex shrink-0 items-center">
              {t.hero.ticker.map((item, i) => (
                <span
                  key={`${half}-${i}`}
                  className="flex items-center gap-6 whitespace-nowrap px-6 font-mono text-xs font-semibold tracking-wider sm:text-sm"
                >
                  {item}
                  <GemIcon className="h-4 w-4 text-paper" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
