import { useRef, useState } from "react";
import { money } from "@/lib/money";
import { ArrowRight, CheckCircle2, ChevronDown, CreditCard, HelpCircle, Zap } from "lucide-react";
import { PRODUCTS } from "@contracts/catalog";
import { useShop } from "@/context/ShopContext";
import { cn } from "@/lib/utils";
import { BadgePill, GemIcon } from "@/components/Brand";

const PACKS = PRODUCTS.filter((p) => p.category === "diamonds");

export function QuickTopUp() {
  const {
    t,
    tx,
    addToCart,
    openCheckout,
    prefillPlayerId,
    setPrefillPlayerId,
    prefillRegion,
    setPrefillRegion,
    lang,
  } = useShop();
  const [selectedId, setSelectedId] = useState("d310");
  const [showHelp, setShowHelp] = useState(false);
  const [idError, setIdError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = PACKS.find((p) => p.id === selectedId) ?? PACKS[0];
  const isIdValid = /^\d{6,12}$/.test(prefillPlayerId.replace(/\s/g, ""));
  const regions = [
    { code: "cis", label: { ru: "Россия / СНГ", tg: "Русия / СОИҲДУ" } },
    { code: "eu", label: { ru: "Европа", tg: "Аврупо" } },
    { code: "br", label: { ru: "Бразилия", tg: "Бразилия" } },
    { code: "na", label: { ru: "Северная Америка", tg: "Амрикои Шимолӣ" } },
    { code: "sea", label: { ru: "Юго-Восточная Азия", tg: "Азияи Ҷанубу-Шарқӣ" } },
  ];

  const handleBuy = () => {
    const clean = prefillPlayerId.replace(/\s/g, "");
    if (!/^\d{6,12}$/.test(clean)) {
      setIdError(t.checkout.errors.PLAYER_ID_INVALID);
      inputRef.current?.focus();
      return;
    }
    setIdError("");
    setPrefillPlayerId(clean);
    addToCart(selected.id, 1, { playerId: clean, region: prefillRegion });
    openCheckout();
  };

  return (
    <section id="topup" className="scroll-mt-24 border-b border-line bg-coal/40 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-ember">
              {t.topup.kicker}
            </p>
            <h2 className="font-display-tight mt-2 text-4xl font-bold text-paper sm:text-5xl">
              {t.topup.title}
            </h2>
            <p className="mt-3 text-base text-ash">{t.topup.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-ash">
            <CreditCard className="h-4 w-4 text-gold" />
            <span>Alif Mobi · Dushanbe City · Visa / MC</span>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left form */}
          <div className="border border-line bg-coal p-5 sm:p-8 lg:col-span-7">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="quick-player-id" className="text-sm font-semibold text-paper">
                    {t.topup.playerId}
                  </label>
                </div>
                <input
                  ref={inputRef}
                  id="quick-player-id"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={prefillPlayerId}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[^\d]/g, "").slice(0, 12);
                    setPrefillPlayerId(clean);
                    if (idError) setIdError("");
                  }}
                  placeholder={t.topup.playerIdPlaceholder}
                  aria-invalid={Boolean(idError)}
                  aria-describedby="quick-player-id-hint"
                  className={cn(
                    "mt-2 min-h-12 w-full border bg-obsidian px-4 font-mono text-lg tracking-wider text-paper placeholder:text-ash/45 focus:border-crimson focus:outline-none",
                    idError ? "border-crimson" : "border-line",
                  )}
                />
                <p
                  id="quick-player-id-hint"
                  className={cn(
                    "mt-2 flex items-center gap-1.5 text-xs",
                    idError ? "text-ember" : isIdValid ? "text-gold" : "text-ash",
                  )}
                >
                  {isIdValid && !idError && <CheckCircle2 className="h-3.5 w-3.5 text-gold" />}
                  {idError || (isIdValid ? t.topup.idValid : t.topup.idInvalid)}
                </p>
                <button
                  type="button"
                  onClick={() => setShowHelp(!showHelp)}
                  aria-expanded={showHelp}
                  aria-controls="id-help-box"
                  className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-xs font-semibold text-gold underline-offset-4 hover:underline"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  {t.topup.findIdTitle}
                  <ChevronDown
                    className={cn("h-3.5 w-3.5 transition-transform", showHelp && "rotate-180")}
                  />
                </button>
                {showHelp && (
                  <p
                    id="id-help-box"
                    className="mt-2 border border-line bg-obsidian p-3 text-xs leading-relaxed text-ash"
                  >
                    {t.topup.findIdText}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="quick-region" className="block text-sm font-semibold text-paper">
                  {t.topup.region}
                </label>
                <select
                  id="quick-region"
                  value={prefillRegion}
                  onChange={(e) => setPrefillRegion(e.target.value)}
                  className="mt-2 min-h-12 w-full cursor-pointer border border-line bg-obsidian px-4 text-sm text-paper focus:border-crimson focus:outline-none"
                >
                  {regions.map((r) => (
                    <option key={r.code} value={r.code}>
                      {tx(r.label)}
                    </option>
                  ))}
                </select>
                <div className="mt-4 flex items-start gap-2.5 border border-line bg-obsidian p-3">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <p className="text-xs leading-relaxed text-ash">{t.topup.deliveryNote}</p>
                </div>
              </div>
            </div>

            <div className="mt-7">
              <p className="text-sm font-semibold text-paper">{t.topup.packLabel}</p>
              <div role="radiogroup" aria-label={t.topup.packLabel} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PACKS.map((pack) => {
                  const active = pack.id === selected.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedId(pack.id)}
                      className={cn(
                        "flex min-h-20 cursor-pointer items-center justify-between gap-3 border p-3.5 text-left transition-colors",
                        active
                          ? "border-crimson bg-crimson/15 ring-1 ring-crimson"
                          : "border-line bg-obsidian hover:border-ash/50",
                      )}
                    >
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 font-display text-xl font-bold uppercase text-paper">
                          <GemIcon className="h-4 w-4 text-gold" />
                          {pack.amount}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-ash">
                          {tx(pack.subtitle)}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-lg font-bold text-gold">
                        {money(pack.price)}
                        <span className="ml-1 text-xs font-medium text-ash">{t.currency}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right preview card */}
          <div className="flex flex-col border border-line bg-coal lg:col-span-5">
            <div className="relative h-48 w-full overflow-hidden bg-iron sm:h-56 lg:h-64">
              <img
                key={selected.image}
                src={selected.image}
                alt={tx(selected.title)}
                width={1000}
                height={1000}
                className="card-zoom h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-coal via-coal/20 to-transparent" />
              {selected.badge && (
                <div className="absolute left-4 top-4">
                  <BadgePill kind={selected.badge} text={t.badges[selected.badge]} />
                </div>
              )}
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-gold">{t.topup.previewTitle}</p>
                  <p className="font-display text-3xl font-bold uppercase text-paper sm:text-4xl">
                    {tx(selected.title)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-line pb-4 text-sm">
                <span className="text-ash">{t.topup.totalLabel}</span>
                <span className="font-mono">
                  {selected.oldPrice && (
                    <span className="mr-2 text-sm text-ash line-through">{selected.oldPrice}</span>
                  )}
                  <span className="text-2xl font-bold text-gold">{money(selected.price)}</span>{" "}
                  <span className="text-sm text-paper">{t.currency}</span>
                </span>
              </div>

              <ul className="mt-4 space-y-2 text-xs text-ash">
                {selected.perks[lang].slice(0, 2).map((perk) => (
                  <li key={perk} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-3 pt-6 sm:flex-row">
                <button
                  type="button"
                  onClick={handleBuy}
                  className="chamfer flex min-h-14 flex-1 cursor-pointer items-center justify-center gap-2 bg-crimson px-5 py-3 font-display text-base font-semibold uppercase tracking-wide text-paper transition-colors hover:bg-crimson-dark"
                >
                  {t.topup.buyNow}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    addToCart(selected.id, 1, {
                      playerId: prefillPlayerId,
                      region: prefillRegion,
                    })
                  }
                  className="min-h-14 cursor-pointer border border-line bg-iron px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-crimson hover:text-gold"
                >
                  {t.topup.addToCart}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
