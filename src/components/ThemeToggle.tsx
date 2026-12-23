import { Moon, Sun } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

// Day / night switch. `wide` is the labelled row used in the phone menu.
export function ThemeToggle({ wide = false, className }: { wide?: boolean; className?: string }) {
  const { lang } = useShop();
  const { theme, toggle } = useTheme();
  const light = theme === "light";
  const tg = lang === "tg";
  const label = light ? (tg ? "Реҷаи шабона" : "Ночной режим") : tg ? "Реҷаи рӯзона" : "Дневной режим";
  const Icon = light ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        "flex cursor-pointer items-center justify-center gap-2 border border-line bg-coal text-paper transition-colors hover:border-ash",
        wide ? "min-h-12 px-4 font-semibold" : "h-11 w-11",
        className,
      )}
    >
      <Icon className="h-5 w-5 text-gold" />
      {wide && label}
    </button>
  );
}
