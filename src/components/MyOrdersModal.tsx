import { ORDER_STATUS_LABELS, type OrderStatus } from "@contracts/catalog";
import { Modal } from "@/components/ui/Modal";
import { useShop } from "@/context/ShopContext";
import { money } from "@/lib/money";
import { trpc } from "@/providers/trpc";

// The signed-in customer's order history. A tap opens the usual order status window.
export function MyOrdersModal({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t, tx, lang, setTrackCode, setTrackOpen } = useShop();
  const query = trpc.shop.myOrders.useQuery(undefined, { enabled: open, staleTime: 0, retry: 1 });
  const tg = lang === "tg";

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={tg ? "Фармоишҳои ман" : "Мои заказы"}>
      {query.isLoading ? (
        <p className="text-sm text-ash">{tg ? "Бор шуда истодааст…" : "Загружаем…"}</p>
      ) : query.isError ? (
        <p className="text-sm text-ember" role="alert">{t.track.error}</p>
      ) : !query.data?.length ? (
        <p className="text-sm text-ash">{tg ? "Ҳоло фармоиш нест." : "Заказов пока нет."}</p>
      ) : (
        <ul className="space-y-3">
          {query.data.map((order) => (
            <li key={order.id}>
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  setTrackCode(order.code);
                  setTrackOpen(true);
                }}
                className="w-full cursor-pointer border border-line bg-obsidian p-4 text-left hover:border-crimson"
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-paper">{order.code}</span>
                  <span className="font-mono text-xs font-bold text-gold">
                    {ORDER_STATUS_LABELS[order.status as OrderStatus][lang]}
                  </span>
                </span>
                {order.items.map((it) => (
                  <span key={it.id} className="mt-2 block text-sm text-paper/90">
                    {tx({ ru: it.titleRu, tg: it.titleTg })} × {it.qty}
                  </span>
                ))}
                <span className="mt-2 flex justify-between gap-3 text-xs text-ash">
                  <span>{new Date(order.createdAt).toLocaleDateString(tg ? "tg-TJ" : "ru-RU")}</span>
                  <span className="font-mono text-sm text-paper">{money(order.total)} {t.currency}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
