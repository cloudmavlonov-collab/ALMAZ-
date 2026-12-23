import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";
const KEY = "almaz-theme";
const listeners = new Set<() => void>();

function read(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

export function setTheme(next: Theme) {
  document.documentElement.classList.toggle("light", next === "light");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#f6f5f2" : "#151516");
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* private mode: the choice just lasts for this visit */
  }
  listeners.forEach((l) => l());
}

export function useTheme() {
  const theme = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    read,
    () => "dark" as Theme,
  );
  return { theme, toggle: () => setTheme(theme === "light" ? "dark" : "light") };
}
