import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { PAYMENT_METHODS } from "@contracts/catalog";
import { trpc } from "@/providers/trpc";
import { useShop } from "@/context/ShopContext";
import { cn } from "@/lib/utils";

type Row = { method: string; account: string; holder: string; note: string; enabled: boolean };

function MethodCard({
  initial,
  passcode,
}: {
  initial: Row;
  passcode: string;
}) {
  const { t, pushToast } = useShop();
  const utils = trpc.useUtils();
  const [row, setRow] = useState<Row>(initial);
  const save = trpc.admin.savePayment.useMutation({
    onSuccess: () => {
      void utils.admin.getPayments.invalidate();
      pushToast(t.admin.paySaved);
    },
  });
  useEffect(() => setRow(initial), [initial]);

  const name = PAYMENT_METHODS.find((m) => m.id === row.method)?.name ?? row.method;
  const field =
    "mt-1.5 min-h-11 w-full border border-line bg-obsidian px-3 text-sm text-paper placeholder:text-ash/40 focus:border-crimson focus:outline-none";

  return (
    <div className={cn("border bg-coal p-4 sm:p-5", row.enabled ? "border-line" : "border-line opacity-70")}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-xl font-bold uppercase text-paper">{name}</h3>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-ash">
          <input
            type="checkbox"
            checked={row.enabled}
            onChange={(e) => setRow({ ...row, enabled: e.target.checked })}
            className="h-5 w-5 cursor-pointer accent-[#e11d2e]"
          />
          {t.admin.payEnabled}
        </label>
      </div>

      <label className="mt-4 block text-xs font-semibold text-paper">
        {t.admin.payAccount}
        <input
          type="text"
          value={row.account}
          maxLength={160}
          onChange={(e) => setRow({ ...row, account: e.target.value })}
          placeholder={t.admin.payAccountPh}
          className={cn(field, "font-mono")}
        />
      </label>
      <label className="mt-3 block text-xs font-semibold text-paper">
        {t.admin.payHolder}
        <input
          type="text"
          value={row.holder}
          maxLength={160}
          onChange={(e) => setRow({ ...row, holder: e.target.value })}
          placeholder={t.admin.payHolderPh}
          className={field}
        />
      </label>
      <label className="mt-3 block text-xs font-semibold text-paper">
        {t.admin.payNote}
        <input
          type="text"
          value={row.note}
          maxLength={500}
          onChange={(e) => setRow({ ...row, note: e.target.value })}
          placeholder={t.admin.payNotePh}
          className={field}
        />
      </label>

      <button
        type="button"
        disabled={save.isPending}
        onClick={() =>
          save.mutate({
            passcode,
            method: row.method as "alif" | "dc" | "eskhata" | "card",
            account: row.account,
            holder: row.holder,
            note: row.note,
            enabled: row.enabled,
          })
        }
        className="chamfer-sm mt-4 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 bg-crimson px-5 text-sm font-semibold text-paper hover:bg-crimson-dark disabled:opacity-60"
      >
        {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {t.admin.paySave}
      </button>
    </div>
  );
}

export function PaymentSettingsPanel({ passcode }: { passcode: string }) {
  const { t } = useShop();
  const query = trpc.admin.getPayments.useQuery({ passcode }, { enabled: Boolean(passcode), retry: false });

  return (
    <section className="mt-8" aria-labelledby="pay-settings-title">
      <h2 id="pay-settings-title" className="font-display text-2xl font-bold uppercase text-paper">
        {t.admin.payTitle}
      </h2>
      <p className="mt-1 text-sm text-ash">{t.admin.paySubtitle}</p>
      {query.isLoading ? (
        <div className="mt-4 flex items-center gap-3 border border-line bg-coal p-6 text-sm text-ash">
          <Loader2 className="h-5 w-5 animate-spin text-gold" />
          {t.common.loading}
        </div>
      ) : query.error ? (
        <p className="mt-4 text-sm text-ember">{t.admin.payLoadFailed}</p>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(query.data ?? []).map((row) => (
            <MethodCard key={row.method} initial={row} passcode={passcode} />
          ))}
        </div>
      )}
    </section>
  );
}
