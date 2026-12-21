import { MessageCircle, Send } from "lucide-react";
import { SUPPORT } from "@/lib/contacts";

// Floating support buttons, always one tap away on a phone.
export function SupportButtons() {
  const base =
    "flex h-12 w-12 items-center justify-center rounded-full text-paper shadow-lg transition-transform hover:scale-105";
  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex flex-col gap-3">
      <a
        href={SUPPORT.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className={`${base} bg-[#25D366]`}
      >
        <MessageCircle className="h-6 w-6" />
      </a>
      <a
        href={SUPPORT.telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Telegram"
        className={`${base} bg-[#229ED9]`}
      >
        <Send className="h-6 w-6" />
      </a>
    </div>
  );
}
