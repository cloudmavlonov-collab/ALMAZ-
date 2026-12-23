import { useState } from "react";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useShop } from "@/context/ShopContext";
import { ChatThread } from "@/components/ChatThread";

// Admin: answer customers' online-chat messages.
export function AdminChatPanel({ passcode }: { passcode: string }) {
  const { lang } = useShop();
  const tg = lang === "tg";
  const utils = trpc.useUtils();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<{ id: string; label: string } | null>(null);

  const threads = trpc.admin.chatThreads.useQuery(
    { passcode },
    { refetchInterval: 5000, retry: false },
  );
  const msgs = trpc.admin.chatMessages.useQuery(
    { passcode, userId: active?.id ?? "x" },
    { enabled: Boolean(active), refetchInterval: 4000, retry: false },
  );
  const reply = trpc.admin.chatReply.useMutation({
    onSuccess: () => {
      void utils.admin.chatMessages.invalidate();
      void utils.admin.chatThreads.invalidate();
    },
  });

  const all = threads.data ?? [];
  const unread = all.reduce((n, t) => n + t.unread, 0);

  return (
    <section className="mt-8 border border-line bg-coal">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 px-4 text-left"
      >
        <span className="flex items-center gap-2 font-display text-xl font-semibold uppercase text-paper">
          <MessageCircle className="h-5 w-5 text-gold" />
          {tg ? "Чат бо муштариён" : "Чат с клиентами"}
        </span>
        {unread > 0 && (
          <span className="rounded-full bg-crimson px-2.5 py-0.5 font-mono text-xs font-bold text-paper">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="border-t border-line">
          {active ? (
            <div className="flex h-[28rem] flex-col">
              <button
                type="button"
                onClick={() => setActive(null)}
                className="flex min-h-11 cursor-pointer items-center gap-2 border-b border-line px-4 text-sm font-semibold text-paper"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="truncate">{active.label}</span>
              </button>
              <ChatThread
                messages={msgs.data ?? []}
                mine="admin"
                sending={reply.isPending}
                onSend={async (text) => {
                  await reply.mutateAsync({ passcode, userId: active.id, text }).catch(() => undefined);
                }}
                placeholder={tg ? "Ҷавоб нависед…" : "Ответ клиенту…"}
                emptyText={tg ? "Паём нест." : "Сообщений нет."}
              />
            </div>
          ) : all.length === 0 ? (
            <p className="p-4 text-sm text-ash">{tg ? "Ҳанӯз паём нест." : "Пока сообщений нет."}</p>
          ) : (
            <ul className="divide-y divide-line">
              {all.map((th) => (
                <li key={th.userId}>
                  <button
                    type="button"
                    onClick={() => setActive({ id: th.userId, label: th.name ? `${th.name} · ${th.email}` : th.email })}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left hover:bg-iron/40"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-paper">
                        {th.name || th.email}
                      </span>
                      <span className="block truncate text-xs text-ash">
                        {th.fromAdmin ? (tg ? "Шумо: " : "Вы: ") : ""}
                        {th.last}
                      </span>
                    </span>
                    {th.unread > 0 && (
                      <span className="shrink-0 rounded-full bg-crimson px-2 py-0.5 font-mono text-xs font-bold text-paper">
                        {th.unread}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
