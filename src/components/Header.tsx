import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Menu, MessageCircle, PackageSearch, ShoppingBag, Star, X } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { Logo } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SupportChat } from "@/components/SupportChat";
import { InstallAppButton } from "@/components/InstallAppButton";
import { AccountButton } from "@/components/AccountButton";
import { MyOrdersModal } from "@/components/MyOrdersModal";
import { cn } from "@/lib/utils";

export function Header() {
  const [chatOpen, setChatOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const {
    t,
    lang,
    setLang,
    cartCount,
    setCartOpen,
    setTrackOpen,
    mobileMenuOpen,
    setMobileMenuOpen,
    setCatalogCategory,
  } = useShop();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileMenuOpen, setMobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, setMobileMenuOpen]);

  const goAnchor = (id: string, category?: "all" | "diamonds") => {
    setMobileMenuOpen(false);
    if (id === "reviews") {
      navigate("/reviews");
      return;
    }
    if (category !== undefined) setCatalogCategory(category);
    if (location.pathname !== "/") {
      navigate("/");
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const links = [
    { label: t.nav.topup, id: "topup" },
    { label: t.nav.shop, id: "shop" },
    { label: t.nav.how, id: "how" },
    { label: t.nav.reviews, id: "reviews" },
    { label: t.nav.faq, id: "faq" },
  ];

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-20 border-b border-line bg-obsidian/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="ALMAZ FF SHOP — главная"
          className="shrink-0"
        >
          <Logo iconOnlyOnPhone />
        </Link>

        <nav aria-label="Основная навигация" className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                goAnchor(link.id);
              }}
              className="flex min-h-11 items-center px-3 text-sm font-medium text-ash transition-colors hover:text-paper focus-visible:text-paper"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Язык / Забон"
            className="flex items-center border border-line bg-coal"
          >
            <button
              type="button"
              onClick={() => setLang("ru")}
              aria-pressed={lang === "ru"}
              className={cn(
                "min-h-11 min-w-10 cursor-pointer px-2.5 font-mono text-xs font-bold transition-colors",
                lang === "ru" ? "bg-paper text-obsidian" : "text-ash hover:text-paper",
              )}
            >
              RU
            </button>
            <button
              type="button"
              onClick={() => setLang("tg")}
              aria-pressed={lang === "tg"}
              className={cn(
                "min-h-11 min-w-10 cursor-pointer px-2.5 font-mono text-xs font-bold transition-colors",
                lang === "tg" ? "bg-paper text-obsidian" : "text-ash hover:text-paper",
              )}
            >
              TJ
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTrackOpen(true);
            }}
            aria-label={t.nav.track}
            title={t.nav.track}
            className="hidden h-11 cursor-pointer items-center gap-2 border border-line bg-coal px-3 text-sm font-medium text-paper transition-colors hover:border-ash md:flex xl:px-4"
          >
            <PackageSearch className="h-4 w-4 text-gold" />
            <span className="hidden xl:inline">{t.nav.track}</span>
          </button>

          <ThemeToggle className="hidden md:flex" />
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label={lang === "tg" ? "Дастгирӣ · чат" : "Поддержка · чат"}
            className="hidden h-11 cursor-pointer items-center gap-2 border border-emerald-500/60 bg-emerald-500/10 px-3 text-sm font-medium text-emerald-400 hover:bg-emerald-500/20 md:flex xl:px-4"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden xl:inline">{lang === "tg" ? "Чат" : "Чат"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setCartOpen(true);
            }}
            aria-label={`${t.cart.title} (${cartCount})`}
            className="chamfer-sm flex h-11 cursor-pointer items-center gap-2 bg-crimson px-3 text-sm font-semibold text-paper transition-colors hover:bg-crimson-dark sm:px-4"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{t.cart.title}</span>
            <span className="chamfer-sm flex min-h-5 min-w-5 items-center justify-center bg-gold px-1 font-mono text-xs font-bold text-obsidian">
              {cartCount}
            </span>
          </button>

          <AccountButton onOrders={() => setOrdersOpen(true)} />

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.common.close : t.nav.menu}
            className="flex h-11 w-11 cursor-pointer items-center justify-center border border-line bg-coal text-paper transition-colors hover:border-ash lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

    </header>
    <MyOrdersModal open={ordersOpen} onOpenChange={setOrdersOpen} />
    <SupportChat open={chatOpen} onClose={() => setChatOpen(false)} />
    {mobileMenuOpen && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.menu}
        className="fixed inset-x-0 bottom-0 top-20 z-10 flex flex-col overflow-y-auto border-t border-line bg-obsidian px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 lg:hidden"
      >
        <nav aria-label={t.nav.menu} className="flex flex-col divide-y divide-line">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                goAnchor(link.id);
              }}
              className="flex min-h-14 items-center justify-between font-display text-2xl font-semibold uppercase text-paper transition-colors hover:text-ember"
            >
              <span>{link.label}</span>
              <span className="font-mono text-xs text-ember">→</span>
            </a>
          ))}
        </nav>
        <div className="mt-6 grid grid-cols-1 gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTrackOpen(true);
            }}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 border border-line bg-coal px-4 font-semibold text-paper"
          >
            <PackageSearch className="h-5 w-5 text-gold" />
            {t.nav.track}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setChatOpen(true);
            }}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 border border-emerald-500/60 bg-emerald-500/10 px-4 font-semibold text-emerald-400"
          >
            <MessageCircle className="h-5 w-5" />
            {lang === "tg" ? "Дастгирӣ · чат онлайн" : "Поддержка · онлайн-чат"}
          </button>
          <button
            type="button"
            onClick={() => goAnchor("reviews")}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 border border-gold/60 bg-gold/10 px-4 font-semibold text-gold"
          >
            <Star className="h-5 w-5" />
            {t.nav.reviews}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setOrdersOpen(true);
            }}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 border border-line bg-coal px-4 font-semibold text-paper"
          >
            <ShoppingBag className="h-5 w-5 text-gold" />
            {lang === "tg" ? "Фармоишҳои ман" : "Мои заказы"}
          </button>
          <ThemeToggle wide />
          <InstallAppButton />
          <button
            type="button"
            onClick={() => goAnchor("topup")}
            className="chamfer flex min-h-12 cursor-pointer items-center justify-center bg-crimson px-4 font-display text-lg font-semibold uppercase tracking-wide text-paper"
          >
            {t.hero.slides[0].cta}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="mt-6 min-h-11 self-start cursor-pointer text-sm font-medium text-ash underline underline-offset-4"
        >
          {t.common.close}
        </button>
      </div>
    )}
    </>
  );
}
