import { useEffect, useState } from "react";
import { useShop } from "@/context/ShopContext";
import { SUPPORT } from "@/lib/contacts";
import { cn } from "@/lib/utils";

// Giveaway ends 3 days after it was announced (2026-12-23 10:36 Dushanbe time).
const ENDS_AT = new Date("2026-12-26T10:36:00+05:00").getTime();

function useLeft() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const ms = Math.max(0, ENDS_AT - now);
  const s = Math.floor(ms / 1000);
  return {
    over: ms === 0,
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

export function GiveawayBanner({ compact = false }: { compact?: boolean }) {
  const { lang } = useShop();
  const tg = lang === "tg";
  const left = useLeft();
  const pad = (n: number) => String(n).padStart(2, "0");
  const time = `${left.d}${tg ? "р" : "д"} ${pad(left.h)}:${pad(left.m)}:${pad(left.s)}`;

  const title = left.over
    ? tg
      ? "Тақсими 110 алмос 💎 оғоз шуд!"
      : "Раздача 110 алмазов 💎 началась!"
    : tg
      ? "Тақсими 110 алмос 💎 баъд аз 3 рӯз 🕐"
      : "110 алмазов раздача 💎 через 3 дня 🕐";

  if (compact) {
    return (
      <a
        href={SUPPORT.telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden min-h-11 items-center gap-2 border border-gold/50 bg-gold/10 px-3 text-xs font-semibold text-gold hover:bg-gold/20 xl:flex"
      >
        <span>💎 110</span>
        {!left.over && <span className="font-mono">{time}</span>}
      </a>
    );
  }

  return (
    <a
      href={SUPPORT.telegramUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "relative mb-5 block overflow-hidden border border-gold/60 bg-gradient-to-br from-[#2a1c05] via-[#1c1406] to-obsidian p-4",
        "shadow-[0_0_30px_-8px_rgba(244,184,46,0.5)]",
      )}
    >
      <p className="font-display text-xl font-bold uppercase leading-tight text-gold">{title}</p>
      {!left.over && (
        <p className="mt-2 font-mono text-2xl font-bold tracking-wider text-paper">{time}</p>
      )}
      <p className="mt-2 text-xs text-ash">
        {tg ? "Тафсилот: Telegram" : "Подробности — в Telegram"} {SUPPORT.telegramUser} →
      </p>
    </a>
  );
}
