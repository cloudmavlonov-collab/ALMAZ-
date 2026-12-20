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
        gsi.renderButton(el, {
          type: "standard",
          theme: "filled_black",
          size: "large",
          text: "signin_with",
          shape: "rectangular",
          width: 260,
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
  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={holder} className="min-h-11" />
      {signingIn && <Loader2 className="h-4 w-4 animate-spin text-gold" />}
      {failed && <p className="text-xs text-ember">{t.auth.failed}</p>}
    </div>
  );
}
