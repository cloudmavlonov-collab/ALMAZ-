import { Link } from "react-router";
import { MessageCircle, PackageSearch, Send, ShieldCheck } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { SUPPORT } from "@/lib/contacts";
import { Logo } from "@/components/Brand";

export function Footer() {
  const { t, lang, setTrackOpen } = useShop();

  return (
    <footer className="border-t border-line bg-obsidian pt-14 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ash">{t.footer.tagline}</p>
            <p className="mt-4 font-mono text-xs text-gold">{t.footer.paymentNote}</p>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ash">
              {t.footer.sections}
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              {[
                { href: "/#topup", label: t.nav.topup },
                { href: "/#shop", label: t.nav.shop },
                { href: "/#how", label: t.nav.how },
                { href: "/reviews", label: t.nav.reviews },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-paper/90 transition-colors hover:text-ember"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ash">
              {t.footer.support}
            </p>
            <p className="mt-3 font-mono text-xs text-gold">
              {lang === "tg" ? "Дастгирӣ 24/7" : "Поддержка 24/7"}
            </p>
            <div className="mt-2 flex flex-col items-start gap-2">
              <a
                href={SUPPORT.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-2 text-sm font-medium text-paper transition-colors hover:text-ember"
              >
                <Send className="h-4 w-4 text-gold" />
                Telegram {SUPPORT.telegramUser}
              </a>
              <a
                href={SUPPORT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-2 text-sm font-medium text-paper transition-colors hover:text-ember"
              >
                <MessageCircle className="h-4 w-4 text-gold" />
                WhatsApp {SUPPORT.whatsappText}
              </a>
              <button
                type="button"
                onClick={() => setTrackOpen(true)}
                className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-paper transition-colors hover:text-ember"
              >
                <PackageSearch className="h-4 w-4 text-gold" />
                {t.footer.track}
              </button>
              <Link
                to="/admin"
                className="flex min-h-11 items-center gap-2 text-sm font-medium text-paper transition-colors hover:text-ember"
              >
                <ShieldCheck className="h-4 w-4 text-gold" />
                {t.footer.admin}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-line pt-6">
          <p className="text-xs leading-relaxed text-ash/90">{t.footer.disclaimer}</p>
          <p className="mt-2 font-mono text-xs text-ash">© 2026 ALMAZ FF SHOP. All rights reserved.</p>
          <Link
            to="/privacy"
            className="mt-1 inline-flex min-h-11 items-center text-xs text-ash underline underline-offset-4 hover:text-ember"
          >
            {lang === "tg" ? "Сиёсати махфият" : "Политика конфиденциальности"}
          </Link>
        </div>
      </div>
    </footer>
  );
}
