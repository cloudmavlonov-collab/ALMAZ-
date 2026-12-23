import { useState } from "react";
import { Loader2, Users } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useShop } from "@/context/ShopContext";

// Admin: everyone who has registered on the site (login/password or Google).
export function UsersPanel({ passcode }: { passcode: string }) {
  const { lang } = useShop();
  const tg = lang === "tg";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const list = trpc.admin.listUsers.useQuery({ passcode }, { retry: false, refetchInterval: 60_000 });
  const all = list.data ?? [];
  const needle = q.trim().toLowerCase();
  const rows = needle
    ? all.filter((u) => u.email.toLowerCase().includes(needle) || u.name.toLowerCase().includes(needle))
    : all;
  const fmt = (d: string | Date) =>
    new Date(d).toLocaleString(tg ? "tg-TJ" : "ru-RU", { dateStyle: "short", timeStyle: "short" });

  return (
    <section className="mt-8 border border-line bg-coal">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 px-4 text-left"
      >
        <span className="flex items-center gap-2 font-display text-xl font-semibold uppercase text-paper">
          <Users className="h-5 w-5 text-gold" />
          {tg ? "Корбарони сабтшуда" : "Зарегистрированные"}
        </span>
        <span className="font-mono text-sm font-bold text-gold">
          {list.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : all.length}
        </span>
      </button>
      {open && (
        <div className="border-t border-line p-4">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tg ? "Ҷустуҷӯ: логин ё email" : "Поиск: логин или email"}
            className="mb-3 min-h-11 w-full border border-line bg-obsidian px-3 text-sm text-paper placeholder:text-ash/40 focus:border-crimson focus:outline-none"
          />
          {rows.length === 0 ? (
            <p className="text-sm text-ash">{tg ? "Ҳанӯз касе нест." : "Пока никого нет."}</p>
          ) : (
            <ul className="divide-y divide-line">
              {rows.map((u) => (
                <li key={u.id} className="py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 break-all font-semibold text-paper">
                      {u.name && u.name !== u.email ? `${u.name} · ` : ""}
                      {u.email}
                    </span>
                    <span className="font-mono text-xs text-gold">
                      {u.method === "google" ? "Google" : tg ? "Логин/парол" : "Логин/пароль"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ash">
                    {tg ? "Сабти ном" : "Регистрация"}: {fmt(u.createdAt)} · {tg ? "Охирин вуруд" : "Последний вход"}:{" "}
                    {fmt(u.lastLoginAt)} · {tg ? "Фармоишҳо" : "Заказов"}: {u.orders}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
