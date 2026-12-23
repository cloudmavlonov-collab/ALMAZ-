import { useEffect } from "react";
import { X, MessageCircle } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { useShop } from "@/context/ShopContext";
import { SUPPORT } from "@/lib/contacts";
import { ChatThread } from "@/components/ChatThread";

// Online chat with the shop owner, opened from the menu.
export function SupportChat({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useShop();
  const tg = lang === "tg";
  const utils = trpc.useUtils();
  const list = trpc.chat.list.useQuery(
    { afterId: 0 },
    { enabled: open, refetchInterval: open ? 4000 : false, retry: false },
  );
  const send = trpc.chat.send.useMutation({
    onSuccess: () => void utils.chat.list.invalidate(),
  });

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[80] flex flex-col bg-obsidian sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[34rem] sm:w-96 sm:border sm:border-line sm:shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-gold" />
          <div>
            <p className="font-display text-lg font-semibold uppercase leading-none text-paper">
              {tg ? "Дастгирӣ" : "Поддержка"}
            </p>
            <p className="mt-0.5 text-xs text-ash">{tg ? "Чат онлайн 24/7" : "Онлайн-чат 24/7"}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-11 w-11 cursor-pointer items-center justify-center border border-line text-paper"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <ChatThread
        messages={list.data ?? []}
        mine="user"
        sending={send.isPending}
        onSend={async (text) => {
          await send.mutateAsync({ text }).catch(() => undefined);
        }}
        placeholder={tg ? "Паём нависед…" : "Напишите сообщение…"}
        emptyText={
          tg
            ? "Саволатонро нависед, мо ҷавоб медиҳем."
            : "Напишите свой вопрос — мы ответим здесь."
        }
        error={send.error ? (tg ? "Нашуд, боз кӯшиш кунед." : "Не отправилось, попробуйте ещё раз.") : undefined}
      />
      <p className="border-t border-line px-4 py-2 text-center text-xs text-ash">
        {tg ? "Ё дар" : "Или в"}{" "}
        <a href={SUPPORT.telegramUrl} target="_blank" rel="noopener noreferrer" className="text-gold underline">
          Telegram
        </a>{" "}
        /{" "}
        <a href={SUPPORT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-gold underline">
          WhatsApp
        </a>
      </p>
    </div>
  );
}
