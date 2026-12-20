import { useState } from "react";
import { LogOut, User } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { GoogleButton } from "@/components/GoogleButton";
import { useAuth } from "@/hooks/useAuth";
import { useShop } from "@/context/ShopContext";

// Header button: opens Google sign-in, or the account card once signed in.
// Hidden entirely until GOOGLE_CLIENT_ID is configured on the server.
export function AccountButton() {
  const { t } = useShop();
  const { clientId, user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  if (!clientId) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={user ? user.name : t.auth.signIn}
        title={user ? user.email : t.auth.signIn}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden border border-line bg-coal text-paper transition-colors hover:border-ash"
      >
        {user?.picture ? (
          <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        ) : (
          <User className="h-5 w-5 text-gold" />
        )}
      </button>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title={user ? user.name : t.checkout.loginTitle}
        description={user ? user.email : t.checkout.loginText}
      >
        {user ? (
          <button
            type="button"
            onClick={async () => {
              await signOut();
              setOpen(false);
            }}
            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 border border-line bg-iron px-5 text-sm font-semibold text-paper hover:border-crimson"
          >
            <LogOut className="h-4 w-4" />
            {t.auth.signOut}
          </button>
        ) : (
          <div className="py-2">
            <GoogleButton onSignedIn={() => setOpen(false)} />
          </div>
        )}
      </Modal>
    </>
  );
}
