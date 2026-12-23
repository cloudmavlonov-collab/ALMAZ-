import { useEffect, useMemo, useState, type FormEvent } from "react";
import { money } from "@/lib/money";
import { Link } from "react-router";
import {
  ArrowLeft,
  Copy,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHODS,
  REGIONS,
  type OrderStatus,
} from "@contracts/catalog";
import { Logo } from "@/components/Brand";
import { AdminChatPanel } from "@/components/AdminChatPanel";
import { UsersPanel } from "@/components/UsersPanel";
import { PaymentSettingsPanel } from "@/components/PaymentSettingsPanel";
import { useShop } from "@/context/ShopContext";
import { trpc } from "@/providers/trpc";
import { cn } from "@/lib/utils";

const ALL_STATUSES: OrderStatus[] = [
  "new",
  "awaiting_payment",
  "processing",
  "completed",
  "cancelled",
];

const PASS_KEY = "almaz_admin_pass";

export function AdminPage() {
  const { t, tx, lang, setLang, pushToast } = useShop();
  const [passInput, setPassInput] = useState("");
  const [passcode, setPasscode] = useState<string>(() => {
    try {
      return sessionStorage.getItem(PASS_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [authError, setAuthError] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const loginMutation = trpc.admin.login.useMutation();
  const utils = trpc.useUtils();

  const listQuery = trpc.admin.listOrders.useQuery(
    { passcode },
    {
      enabled: Boolean(passcode),
      retry: false,
      refetchInterval: 20_000,
    },
  );

  const supplier = trpc.admin.supplierStatus.useQuery(
    { passcode },
    { enabled: Boolean(passcode), retry: false },
  );
  const autoDeliver = trpc.admin.autoDeliver.useMutation({
    onSuccess: (r) => {
      void utils.admin.listOrders.invalidate();
      pushToast(r.ok ? "⚡ Алмос фиристода шуд / Алмазы отправлены" : `⚠ ${r.error}`);
    },
    onError: (e) => {
      void utils.admin.listOrders.invalidate();
      pushToast(`⚠ ${e.message}`);
    },
  });

  const updateStatus = trpc.admin.updateStatus.useMutation({
    onSuccess: () => {
      void utils.admin.listOrders.invalidate();
      pushToast(t.admin.saved);
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (
      listQuery.error &&
      (listQuery.error.data?.code === "UNAUTHORIZED" ||
        listQuery.error.message.includes("ADMIN_WRONG_PASSCODE"))
    ) {
      setPasscode("");
      setAuthError(t.admin.wrongPass);
      try {
        sessionStorage.removeItem(PASS_KEY);
      } catch {
        /* ignore */
      }
    }
  }, [listQuery.error, t.admin.wrongPass]);

  const onLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      await loginMutation.mutateAsync({ passcode: passInput });
      try {
        sessionStorage.setItem(PASS_KEY, passInput);
      } catch {
        /* ignore */
      }
      setPasscode(passInput);
      setPassInput("");
    } catch {
      setAuthError(t.admin.wrongPass);
    }
  };

  const orders = useMemo(() => {
    const all = listQuery.data?.orders ?? [];
    return statusFilter === "all"
      ? all
      : all.filter((o) => o.status === statusFilter);
  }, [listQuery.data, statusFilter]);

  const stats = listQuery.data?.stats;

  return (
    <div className="min-h-dvh bg-obsidian text-paper">
      <header className="border-b border-line bg-coal">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden h-8 w-px bg-line sm:block" />
            <span className="hidden font-mono text-xs font-semibold uppercase tracking-widest text-gold sm:inline">
              ADMIN
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-line bg-obsidian" role="group" aria-label="Язык / Забон">
              <button
                type="button"
                onClick={() => setLang("ru")}
                aria-pressed={lang === "ru"}
                className={cn(
                  "min-h-11 cursor-pointer px-3 font-mono text-xs font-bold",
                  lang === "ru" ? "bg-paper text-obsidian" : "text-ash",
                )}
              >
                RU
              </button>
              <button
                type="button"
                onClick={() => setLang("tg")}
                aria-pressed={lang === "tg"}
                className={cn(
                  "min-h-11 cursor-pointer px-3 font-mono text-xs font-bold",
                  lang === "tg" ? "bg-paper text-obsidian" : "text-ash",
                )}
              >
                TJ
              </button>
            </div>
            <Link
              to="/"
              className="flex min-h-11 items-center gap-2 border border-line bg-obsidian px-4 text-xs font-semibold text-paper transition-colors hover:border-crimson"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.admin.backToShop}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {!passcode ? (
          <div className="mx-auto max-w-md border border-line bg-coal p-6 sm:p-8">
            <span className="chamfer flex h-14 w-14 items-center justify-center bg-crimson">
              <Lock className="h-6 w-6 text-paper" />
            </span>
            <h1 className="mt-5 font-display text-3xl font-bold uppercase text-paper">
              {t.admin.loginTitle}
            </h1>
            <p className="mt-2 text-sm text-ash">{t.admin.subtitle}</p>

            <form onSubmit={onLogin} className="mt-6">
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-paper">
                {t.admin.passcode}
              </label>
              <input
                id="admin-pass"
                type="password"
                value={passInput}
                onChange={(e) => {
                  setPassInput(e.target.value);
                  if (authError) setAuthError("");
                }}
                autoComplete="current-password"
                className="mt-2 min-h-12 w-full border border-line bg-obsidian px-4 font-mono text-base text-paper focus:border-crimson focus:outline-none"
              />
              {authError && (
                <p role="alert" className="mt-2 text-xs text-ember">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={loginMutation.isPending || !passInput}
                className="chamfer mt-5 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 bg-crimson px-6 font-display text-base font-semibold uppercase tracking-wide text-paper hover:bg-crimson-dark disabled:opacity-50"
              >
                {loginMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {t.admin.loginBtn}
              </button>
            </form>
          </div>
        ) : (
          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h1 className="font-display-tight text-3xl font-bold text-paper sm:text-5xl">
                  {t.admin.title}
                </h1>
                <p className="mt-2 text-sm text-ash">{t.admin.subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => listQuery.refetch()}
                  className="flex min-h-11 cursor-pointer items-center gap-2 border border-line bg-coal px-4 text-xs font-semibold text-paper hover:border-crimson"
                >
                  <RefreshCw className={cn("h-4 w-4 text-gold", listQuery.isFetching && "animate-spin")} />
                  {t.admin.refresh}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPasscode("");
                    try {
                      sessionStorage.removeItem(PASS_KEY);
                    } catch {
                      /* ignore */
                    }
                  }}
                  className="min-h-11 cursor-pointer border border-line bg-iron px-4 text-xs font-semibold text-ash hover:text-paper"
                >
                  {t.admin.logout}
                </button>
              </div>
            </div>

            <PaymentSettingsPanel passcode={passcode} />
            <AdminChatPanel passcode={passcode} />
            <UsersPanel passcode={passcode} />

            {/* Stats */}
            <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: t.admin.statTotal, value: stats?.total ?? 0, gold: false },
                { label: t.admin.statNew, value: stats?.newCount ?? 0, gold: true },
                { label: t.admin.statActive, value: stats?.activeCount ?? 0, gold: false },
                { label: t.admin.statRevenue, value: `${money(stats?.revenue ?? 0)} ${t.currency}`, gold: true },
              ].map((card) => (
                <div key={card.label} className="border border-line bg-coal p-4 sm:p-5">
                  <p className="text-xs text-ash">{card.label}</p>
                  <p className={cn("mt-2 font-mono text-2xl font-bold sm:text-3xl", card.gold ? "text-gold" : "text-paper")}>
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Status filters */}
            <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={cn(
                  "min-h-11 shrink-0 cursor-pointer border px-4 text-xs font-semibold",
                  statusFilter === "all"
                    ? "border-crimson bg-crimson text-paper"
                    : "border-line bg-coal text-ash",
                )}
              >
                {t.admin.filterAll}
              </button>
              {ALL_STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    "min-h-11 shrink-0 cursor-pointer border px-4 text-xs font-semibold",
                    statusFilter === status
                      ? "border-crimson bg-crimson text-paper"
                      : "border-line bg-coal text-ash",
                  )}
                >
                  {ORDER_STATUS_LABELS[status][lang]}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-4">
              {listQuery.isLoading ? (
                <div className="flex items-center gap-3 border border-line bg-coal p-8 text-sm text-ash">
                  <Loader2 className="h-5 w-5 animate-spin text-gold" />
                  {t.common.loading}
                </div>
              ) : orders.length === 0 ? (
                <div className="border border-line bg-coal p-10 text-center text-sm text-ash">
                  {t.admin.empty}
                </div>
              ) : (
                orders.map((order) => (
                  <article key={order.id} className="border border-line bg-coal p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 border-b border-line pb-4 lg:flex-row lg:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-xl font-bold text-gold">{order.code}</span>
                          <span className="font-mono text-xs text-ash">
                            {new Date(order.createdAt).toLocaleString(lang === "tg" ? "tg-TJ" : "ru-RU")}
                          </span>
                        </div>
                        {order.customer && (
                          <p className="mt-1 text-xs text-ash">
                            {t.admin.customer}:{" "}
                            <span className="text-paper">
                              {order.customer.name} · {order.customer.email}
                            </span>
                          </p>
                        )}
                        <p className="mt-1 text-xs text-ash">
                          {t.admin.contact}:{" "}
                          <span className="select-all font-mono text-sm font-semibold text-paper">
                            {order.contact}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {supplier.data?.configured &&
                          order.status !== "completed" &&
                          order.status !== "cancelled" && (
                            <button
                              type="button"
                              disabled={autoDeliver.isPending}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    lang === "tg"
                                      ? "Пардохт тасдиқ шудааст? Алмос фавран фиристода мешавад."
                                      : "Оплата подтверждена? Алмазы будут отправлены сразу.",
                                  )
                                )
                                  autoDeliver.mutate({ passcode, orderId: order.id });
                              }}
                              className="min-h-11 cursor-pointer bg-crimson px-4 text-xs font-bold text-paper hover:bg-crimson-dark disabled:opacity-50"
                            >
                              ⚡ {lang === "tg" ? "Автовыдача" : "Автовыдача"}
                            </button>
                          )}
                        <label htmlFor={`status-${order.id}`} className="sr-only">
                          {t.admin.updateStatus}
                        </label>
                        <select
                          id={`status-${order.id}`}
                          value={order.status}
                          disabled={updateStatus.isPending}
                          onChange={(e) =>
                            updateStatus.mutate({
                              passcode,
                              orderCode: order.code,
                              status: e.target.value as OrderStatus,
                            })
                          }
                          className={cn(
                            "min-h-11 cursor-pointer border px-3 font-mono text-xs font-bold",
                            order.status === "completed"
                              ? "border-gold bg-gold/15 text-gold"
                              : order.status === "cancelled"
                                ? "border-line bg-obsidian text-ash"
                                : "border-crimson bg-crimson/15 text-paper",
                          )}
                        >
                          {ALL_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-obsidian text-paper">
                              {ORDER_STATUS_LABELS[s][lang]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-6 md:grid-cols-12">
                      <div className="md:col-span-6">
                        <ul className="space-y-1.5 text-sm">
                          {order.items.map((it) => (
                            <li key={it.id} className="flex justify-between gap-3">
                              <span className="text-paper/90">
                                {tx({ ru: it.titleRu, tg: it.titleTg })} × {it.qty}
                              </span>
                              <span className="font-mono text-paper">
                                {money(it.unitPrice * it.qty)} {t.currency}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {order.discount > 0 && (
                          <p className="mt-2 text-xs text-gold">
                            {t.admin.discount} ({order.promoCode}): −{money(order.discount)} {t.currency}
                          </p>
                        )}
                        <p className="mt-2 border-t border-line pt-2 text-sm font-bold">
                          {t.admin.total}:{" "}
                          <span className="font-mono text-xl text-gold">
                            {money(order.total)} {t.currency}
                          </span>
                        </p>
                      </div>

                      <div className="space-y-1.5 text-xs text-ash md:col-span-6">
                        <p>
                          {t.track.payment}:{" "}
                          <span className="text-paper">
                            {PAYMENT_METHODS.find((m) => m.id === order.paymentMethod)?.name ??
                              order.paymentMethod}
                          </span>
                        </p>
                        {order.playerId && (
                          <p className="flex flex-wrap items-center gap-2">
                            <span>
                              {t.admin.playerId}:{" "}
                              <span className="font-mono text-sm font-bold text-gold">
                                {order.playerId}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(order.playerId ?? "");
                                  pushToast(t.toast.copied);
                                } catch {
                                  /* ignore */
                                }
                              }}
                              aria-label={t.common.copy}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-line text-paper hover:border-crimson"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </p>
                        )}
                        {order.region && (
                          <p>
                            {t.admin.region}:{" "}
                            <span className="text-paper">
                              {tx(
                                REGIONS.find((r) => r.code === order.region)?.label ?? {
                                  ru: order.region,
                                  tg: order.region,
                                },
                              )}
                            </span>
                          </p>
                        )}
                        {order.comment && (
                          <p className="border border-line bg-obsidian p-2.5 text-paper">
                            {t.admin.comment}: {order.comment}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs text-ash">
              <ShieldCheck className="h-4 w-4 text-gold" />
              <span>Auto-refresh 20s · Drizzle MySQL</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
