import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useShop } from "@/context/ShopContext";

type GsiWindow = Window & {
  google?: {
    accounts: {
      id: {
        initialize: (cfg: {
          client_id: string;
          callback: (r: { credential?: string }) => void;
        }) => void;
        renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
      };
    };
  };
};

let gsiPromise: Promise<void> | null = null;

function loadGsi(): Promise<void> {
  if ((window as GsiWindow).google?.accounts?.id) return Promise.resolve();
  if (!gsiPromise) {
    gsiPromise = new Promise<void>((resolve, reject) => {
      const el = document.createElement("script");
      el.src = "https://accounts.google.com/gsi/client";
      el.async = true;
      el.defer = true;
      el.onload = () => resolve();
      el.onerror = () => {
        gsiPromise = null;
        reject(new Error("gsi"));
      };
      document.head.appendChild(el);
    });
  }
  return gsiPromise;
}

export function GoogleButton({ onSignedIn }: { onSignedIn?: () => void }) {
  const { t } = useShop();
  const { clientId, signInWithCredential, signingIn } = useAuth();
  const holder = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  // The Google callback outlives renders, so it reads the latest handlers here.
  const latest = useRef({ signInWithCredential, onSignedIn });
  latest.current = { signInWithCredential, onSignedIn };

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    loadGsi()
      .then(() => {
        const el = holder.current;
        const gsi = (window as GsiWindow).google?.accounts.id;
        if (cancelled || !el || !gsi) return;
        gsi.initialize({
          client_id: clientId,
          callback: (res) => {
            if (!res.credential) return;
            latest.current
              .signInWithCredential(res.credential)
              .then(() => latest.current.onSignedIn?.())
              .catch(() => undefined);
          },
        });
        el.innerHTML = "";
        const width = Math.min(400, Math.max(200, Math.round(box.current?.clientWidth ?? 300)));
        gsi.renderButton(el, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "signin_with",
          shape: "pill",
          width,
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (!clientId) return null;
  // Our own good-looking button is drawn underneath; Google's real button sits on top,
  // invisible, so the tap still goes through Google's secure sign-in.
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={box}
        className="group relative h-12 w-full overflow-hidden rounded-full"
        style={{ colorScheme: "light" }}
      >
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-3 rounded-full bg-white text-[15px] font-semibold text-[#1f1f1f] shadow-[0_0_0_1px_rgba(255,255,255,0.15),0_6px_20px_-6px_rgba(66,133,244,0.55)] transition-transform group-active:scale-[0.98]">
          <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.1 7-10.2 7-17.6z"/>
            <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/>
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.300-8.300 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/>
          </svg>
          {t.auth.googleBtn}
        </div>
        <div
          ref={holder}
          className="absolute left-0 top-0 w-full origin-top opacity-[0.01]"
          style={{ transform: "scaleY(1.2)" }}
        />
      </div>
      {signingIn && <Loader2 className="h-4 w-4 animate-spin text-gold" />}
      {failed && <p className="text-xs text-ember">{t.auth.failed}</p>}
    </div>
  );
}
