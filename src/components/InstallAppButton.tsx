import { useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import {
  canPromptInstall,
  isIos,
  isStandalone,
  promptInstall,
  subscribeInstall,
} from "@/lib/installPrompt";

// "Download app" for the phone menu. The shop is a PWA: installing it puts an
// ALMAZ icon on the home screen and opens fullscreen, like a normal app.
export function InstallAppButton() {
  const { t } = useShop();
  const canPrompt = useSyncExternalStore(subscribeInstall, canPromptInstall, () => false);
  const [help, setHelp] = useState(false);

  if (isStandalone()) return null;

  const onClick = async () => {
    if (canPrompt) {
      const ok = await promptInstall();
      if (!ok) setHelp(true);
      return;
    }
    setHelp((v) => !v);
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => void onClick()}
        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 border border-gold/60 bg-gold/10 px-4 font-semibold text-gold hover:bg-gold/20"
      >
        <Download className="h-5 w-5" />
        {t.nav.install}
      </button>
      {help && (
        <p className="mt-2 border border-line bg-coal p-3 text-sm leading-relaxed text-paper">
          {isIos() ? t.nav.installIos : t.nav.installAndroid}
        </p>
      )}
    </div>
  );
}
