import { createContext, useCallback, useContext, useState } from "react";

export type Theme = "light" | "dark";

const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Set by the root loader from the `theme` cookie, so SSR markup matches the boot script's result. */
export const ServerThemeContext = createContext<Theme | null>(null);

function getInitialTheme(serverTheme: Theme | null): Theme {
  if (typeof document === "undefined") return serverTheme ?? "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function useTheme() {
  const serverTheme = useContext(ServerThemeContext);
  const [theme, setThemeState] = useState<Theme>(() => getInitialTheme(serverTheme));

  const applyTheme = useCallback((next: Theme) => {
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("theme", next);
    document.cookie = `theme=${next}; path=/; max-age=${THEME_COOKIE_MAX_AGE}; samesite=lax`;
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === "dark" ? "light" : "dark");
  }, [theme, applyTheme]);

  return { theme, toggleTheme };
}
