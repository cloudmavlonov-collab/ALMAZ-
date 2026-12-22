import { ArrowRight, CheckCircle2, CreditCard, PackageSearch, ShieldCheck } from "lucide-react";
import { useShop } from "@/context/ShopContext";

export function HowItWorks() {
  const { t, setTrackOpen, setCatalogCategory } = useShop();

  const goCatalogCategory = (cat: "vouchers" | "levelup") => {
    setCatalogCategory(cat);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section id="how" className="scroll-mt-24 border-y border-line bg-coal/30 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Sticky sidecar — left column pins while steps scroll */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <div className="border border-line bg-obsidian p-6 sm:p-8">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-gold">
                    <ShieldCheck className="h-4 w-4" />
                    ALMAZ SECURE
                  </div>
                  <h2 className="font-display-tight mt-4 text-3xl font-bold text-paper sm:text-5xl">
                    {t.how.stickyTitle}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-ash sm:text-base">
                    {t.how.stickyText}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTrackOpen(true)}
                    className="mt-6 inline-flex min-h-12 cursor-pointer items-center gap-2 border border-line bg-coal px-4 text-sm font-semibold text-paper transition-colors hover:border-crimson hover:text-gold"
                  >
                    <PackageSearch className="h-4 w-4 text-gold" />
                    {t.how.stickyCta}
                  </button>
                </div>

                <div className="mt-4 border border-line bg-obsidian p-6">
                  <div className="flex items-center gap-2 text-sm font-semibold text-paper">
                    <CreditCard className="h-4 w-4 text-gold" />
                    {t.how.paymentTitle}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Alif Mobi", "Dushanbe City", "VISA", "Mastercard"].map((name) => (
                      <span
                        key={name}
                        className="border border-line bg-coal px-3 py-1.5 font-mono text-xs font-bold tracking-wide text-paper"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-ash">{t.how.paymentNote}</p>
                </div>
              </div>
            </div>

            {/* Scrolling steps */}
            <div className="lg:col-span-7">
              <p className="text-base text-ash sm:max-w-xl">{t.how.subtitle}</p>
              <div className="mt-8 divide-y divide-line border-y border-line">
                {t.how.steps.map((step, i) => (
                  <div key={step.title} className="group flex gap-5 py-7 sm:gap-8 sm:py-9">
                    <div className="flex flex-col items-center">
                      <span className="chamfer-sm flex h-12 w-12 shrink-0 items-center justify-center bg-crimson font-mono text-lg font-bold text-paper transition-transform group-hover:scale-105">
                        0{i + 1}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-2xl font-bold uppercase text-paper sm:text-3xl">
                        {step.title}
                      </h3>
                      <p className="mt-2 max-w-lg text-sm leading-relaxed text-ash sm:text-base">
                        {step.text}
                      </p>
                    </div>
                    <CheckCircle2 className="mt-1 hidden h-5 w-5 shrink-0 text-gold/60 sm:block" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-bleed category showcase break */}
      <section aria-label={t.catalog.title} className="border-b border-line bg-obsidian py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-12">
            <button
              type="button"
              onClick={() => goCatalogCategory("vouchers")}
              className="group relative min-h-64 cursor-pointer overflow-hidden border border-line text-left md:col-span-7 md:min-h-80"
            >
              <img
                src="/images/account-legend.webp"
                alt={t.catalog.title}
                width={900}
                height={1125}
                loading="lazy"
                style={{ objectPosition: "center 20%" }}
                className="card-zoom absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
              <div className="relative flex h-full flex-col justify-end p-6 sm:p-8">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-gold">
                  {t.badges.rare}
                </span>
                <h3 className="mt-2 font-display text-3xl font-bold uppercase text-paper sm:text-4xl">
                  {t.showcase.accountsTitle}
                </h3>
                <p className="mt-1 flex items-center gap-2 text-sm text-paper/90">
                  <span>{t.showcase.cta}</span>
                  <ArrowRight className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => goCatalogCategory("levelup")}
              className="group relative min-h-64 cursor-pointer overflow-hidden border border-line text-left md:col-span-5 md:min-h-80"
            >
              <img
                src="/images/booyah-pass.webp"
                alt={t.catalog.title}
                width={900}
                height={1350}
                loading="lazy"
                style={{ objectPosition: "center 30%" }}
                className="card-zoom absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-transparent" />
              <div className="relative flex h-full flex-col justify-end p-6 sm:p-8">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-ember">
                  Booyah Pass
                </span>
                <h3 className="mt-2 font-display text-3xl font-bold uppercase text-paper sm:text-4xl">
                  {t.showcase.passesTitle}
                </h3>
                <p className="mt-1 flex items-center gap-2 text-sm text-paper/90">
                  <span>{t.showcase.cta}</span>
                  <ArrowRight className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
