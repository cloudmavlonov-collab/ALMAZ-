import { useState, type FormEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Link } from "react-router";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Brand";
import { GoogleButton } from "@/components/GoogleButton";
import { useAuth } from "@/hooks/useAuth";
import { useShop } from "@/context/ShopContext";
import { cn } from "@/lib/utils";

// Nothing in the shop is shown until the visitor has signed in or registered.
export function AuthGate({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useShop();
  const auth = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (auth.user) return <>{children}</>;

  if (auth.meLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-obsidian">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
      </div>
    );
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const v = { login: login.trim(), password };
      if (mode === "login") await auth.login(v);
      else await auth.register(v);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      const errors = t.auth.errors as Record<string, string>;
      const code = Object.keys(errors).find((k) => msg.includes(k));
      setError(errors[code ?? "GENERIC"]);
    } finally {
      setBusy(false);
    }
  };

  const input =
    "min-h-12 w-full border border-line bg-obsidian px-3.5 text-base text-paper placeholder:text-ash/40 focus:border-crimson focus:outline-none";

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-obsidian px-4 py-8 text-paper">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="flex border border-line text-xs font-semibold">
            {(["ru", "tg"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={cn(
                  "min-h-9 cursor-pointer px-3 uppercase",
                  lang === l ? "bg-crimson text-paper" : "bg-coal text-ash",
                )}
              >
                {l}
              </button>
            ))}
          </div>
          </div>
        </div>

        <div className="border border-line bg-coal p-5">
          <h1 className="font-display text-2xl font-bold uppercase">{t.auth.gateTitle}</h1>
          <p className="mt-1 text-sm text-ash">{t.auth.gateText}</p>

          <div className="mt-5 grid grid-cols-2 border border-line text-sm font-semibold">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={cn(
                  "min-h-11 cursor-pointer",
                  mode === m ? "bg-crimson text-paper" : "bg-obsidian text-ash",
                )}
              >
                {m === "login" ? t.auth.tabLogin : t.auth.tabRegister}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="mt-5 space-y-3">
            <div>
              <label htmlFor="gate-login" className="mb-1 block text-xs text-ash">
                {t.auth.loginLabel}
              </label>
              <input
                id="gate-login"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder={t.auth.loginPh}
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                maxLength={60}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="gate-pass" className="mb-1 block text-xs text-ash">
                {t.auth.passLabel}
              </label>
              <input
                id="gate-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passPh}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                maxLength={100}
                className={input}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-ember">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || login.trim().length < 3 || password.length < 1}
              className="chamfer-sm flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 bg-crimson px-5 text-sm font-semibold text-paper hover:bg-crimson-dark disabled:opacity-50"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "login" ? t.auth.doLogin : t.auth.doRegister}
            </button>
          </form>

          {auth.clientId && (
            <>
              <div className="my-5 flex items-center gap-3 text-xs text-ash">
                <span className="h-px flex-1 bg-line" />
                {t.auth.or}
                <span className="h-px flex-1 bg-line" />
              </div>
              <GoogleButton />
            </>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-ash">
          <Link to="/privacy" className="underline hover:text-paper">
            {lang === "tg" ? "Сиёсати махфият" : "Политика конфиденциальности"}
          </Link>
        </p>
      </div>
    </div>
  );
}
