import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import { getProduct, type CategoryFilter, type Lang, type LocalText } from "@contracts/catalog";
import { computeTotals, findPromo, normalizePromo } from "@contracts/promos";
import { TRANSLATIONS, type Dict } from "@/lib/i18n";
import { trpc } from "@/providers/trpc";

export interface CartItem {
  productId: string;
  qty: number;
}

export interface ToastMsg {
  id: number;
  text: string;
  tone: "success" | "info" | "error";
}

interface ShopContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
  tx: (text: LocalText) => string;
  cart: CartItem[];
  addToCart: (
    productId: string,
    qty?: number,
    opts?: { openCart?: boolean; playerId?: string; region?: string },
  ) => void;
  removeFromCart: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  discount: number;
  total: number;
  appliedPromo: string | null;
  applyPromo: (code: string) => Promise<boolean>;
  removePromo: () => void;
  prefillPlayerId: string;
  setPrefillPlayerId: (v: string) => void;
  prefillRegion: string;
  setPrefillRegion: (v: string) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (v: boolean) => void;
  openCheckout: () => void;
  trackOpen: boolean;
  setTrackOpen: (v: boolean) => void;
  trackCode: string;
  setTrackCode: (v: string) => void;
  productModalId: string | null;
  setProductModalId: (id: string | null) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  catalogCategory: CategoryFilter;
  setCatalogCategory: (c: CategoryFilter) => void;
  pushToast: (text: string, tone?: ToastMsg["tone"]) => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const CART_KEY = "almaz_ff_cart_v2";
const LANG_KEY = "almaz_ff_lang_v1";
const PROMO_KEY = "almaz_ff_promo_v1";

export function ShopProvider({ children }: { children: ReactNode }) {
  const utils = trpc.useUtils();
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "tg" || saved === "ru") return saved;
    } catch {
      /* ignore */
    }
    return "ru";
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed)
        ? parsed.filter((c) => getProduct(c.productId) && c.qty > 0)
        : [];
    } catch {
      return [];
    }
  });
  const [appliedPromo, setAppliedPromo] = useState<string | null>(() => {
    try {
      const saved = normalizePromo(localStorage.getItem(PROMO_KEY));
      return findPromo(saved) ? saved : null;
    } catch {
      return null;
    }
  });
  const [prefillPlayerId, setPrefillPlayerId] = useState("");
  const [prefillRegion, setPrefillRegion] = useState("cis");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackCode, setTrackCode] = useState("");
  const [productModalId, setProductModalId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catalogCategory, setCatalogCategory] = useState<CategoryFilter>("all");
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const toastIdRef = useRef(1);

  const pushToast = useCallback((text: string, tone: ToastMsg["tone"] = "success") => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const t = TRANSLATIONS[lang];

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  useEffect(() => {
    document.documentElement.lang = lang === "tg" ? "tg" : "ru";
    document.title = t.metaTitle;
  }, [lang, t.metaTitle]);

  const tx = useCallback((text: LocalText) => text[lang], [lang]);

  const addToCart = useCallback(
    (
      productId: string,
      qty = 1,
      opts?: { openCart?: boolean; playerId?: string; region?: string },
    ) => {
      const product = getProduct(productId);
      if (!product) return;
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId
              ? { ...i, qty: Math.min(20, i.qty + qty) }
              : i,
          );
        }
        return [...prev, { productId, qty: Math.min(20, qty) }];
      });
      if (opts?.playerId !== undefined) setPrefillPlayerId(opts.playerId);
      if (opts?.region !== undefined) setPrefillRegion(opts.region);
      pushToast(`${t.toast.added}: ${product.title[lang]}`);
      if (opts?.openCart) {
        setProductModalId(null);
        setCartOpen(true);
      }
    },
    [lang, pushToast, t.toast.added],
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      pushToast(t.toast.removed, "info");
    },
    [pushToast, t.toast.removed],
  );

  const setQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, qty: Math.min(20, qty) } : i,
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    pushToast(t.toast.cartCleared, "info");
  }, [pushToast, t.toast.cartCleared]);

  const openCheckout = useCallback(() => {
    setCartOpen(false);
    setProductModalId(null);
    setCheckoutOpen(true);
  }, []);

  const removePromo = useCallback(() => {
    setAppliedPromo(null);
    try {
      localStorage.removeItem(PROMO_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const applyPromo = useCallback(
    async (code: string) => {
      const clean = normalizePromo(code);
      if (!clean) return false;
      const lines = cart
        .map((item) => {
          const p = getProduct(item.productId);
          return p ? { price: p.price, qty: item.qty } : null;
        })
        .filter((x): x is { price: number; qty: number } => x !== null);
      const subtotalValue = computeTotals(lines).subtotal;
      try {
        const result = await utils.shop.validatePromo.fetch({
          code: clean,
          subtotal: subtotalValue,
        });
        if (result.valid && result.code) {
          setAppliedPromo(result.code);
          try {
            localStorage.setItem(PROMO_KEY, result.code);
          } catch {
            /* ignore */
          }
          pushToast(t.toast.promoApplied);
          return true;
        }
      } catch {
        /* fall through */
      }
      return false;
    },
    [cart, pushToast, t.toast.promoApplied, utils],
  );

  const totals = useMemo(() => {
    const lines = cart
      .map((item) => {
        const p = getProduct(item.productId);
        return p ? { price: p.price, qty: item.qty } : null;
      })
      .filter((x): x is { price: number; qty: number } => x !== null);
    return computeTotals(lines, appliedPromo);
  }, [cart, appliedPromo]);

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.qty, 0),
    [cart],
  );

  const value: ShopContextValue = {
    lang,
    setLang,
    t,
    tx,
    cart,
    addToCart,
    removeFromCart,
    setQty,
    clearCart,
    cartCount,
    subtotal: totals.subtotal,
    discount: totals.discount,
    total: totals.total,
    appliedPromo: totals.promoCode,
    applyPromo,
    removePromo,
    prefillPlayerId,
    setPrefillPlayerId,
    prefillRegion,
    setPrefillRegion,
    cartOpen,
    setCartOpen,
    checkoutOpen,
    setCheckoutOpen,
    openCheckout,
    trackOpen,
    setTrackOpen,
    trackCode,
    setTrackCode,
    productModalId,
    setProductModalId,
    mobileMenuOpen,
    setMobileMenuOpen,
    catalogCategory,
    setCatalogCategory,
    pushToast,
  };

  return (
    <ShopContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end sm:pb-[env(safe-area-inset-bottom)]"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="toast-in pointer-events-auto flex w-full max-w-sm items-center gap-3 border border-line bg-iron px-4 py-3 text-sm font-medium text-paper shadow-2xl"
          >
            {toast.tone === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-gold" />
            ) : toast.tone === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-ember" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-ash" />
            )}
            <span className="flex-1 leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((item) => item.id !== toast.id))
              }
              aria-label={t.common.close}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-ash transition-colors hover:text-paper"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ShopContext.Provider>
  );
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
}
