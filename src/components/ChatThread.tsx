import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export type ChatMsg = { id: number; fromAdmin: boolean; text: string; createdAt: string | Date };

// Message list + input, shared by the customer chat and the admin reply view.
// `mine` decides which side is "me": customers are on the user side, the admin on the admin side.
export function ChatThread({
  messages,
  mine,
  onSend,
  sending,
  placeholder,
  emptyText,
  error,
}: {
  messages: ChatMsg[];
  mine: "user" | "admin";
  onSend: (text: string) => Promise<void> | void;
  sending: boolean;
  placeholder: string;
  emptyText: string;
  error?: string;
}) {
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const count = messages.length;

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [count]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v || sending) return;
    setText("");
    await onSend(v);
  };

  const time = (d: string | Date) =>
    new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3">
        {messages.length === 0 && <p className="py-8 text-center text-sm text-ash">{emptyText}</p>}
        {messages.map((m) => {
          const isMine = (mine === "admin") === m.fromAdmin;
          return (
            <div key={m.id} className={cn("flex", isMine ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[82%] rounded-2xl px-3.5 py-2 text-sm",
                  isMine ? "rounded-br-sm bg-crimson text-paper" : "rounded-bl-sm bg-iron text-paper",
                )}
              >
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
                <p className="mt-0.5 text-right font-mono text-[10px] opacity-60">{time(m.createdAt)}</p>
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      {error && <p className="px-4 pb-1 text-xs text-ember">{error}</p>}
      <form onSubmit={submit} className="flex gap-2 border-t border-line p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          maxLength={1000}
          className="min-h-12 min-w-0 flex-1 rounded-full border border-line bg-obsidian px-4 text-base text-paper placeholder:text-ash/40 focus:border-crimson focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          aria-label="Send"
          className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-crimson text-paper disabled:opacity-50"
        >
          {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        </button>
      </form>
    </div>
  );
}
