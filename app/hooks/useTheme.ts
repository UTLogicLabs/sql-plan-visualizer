import { useCallback, useState } from "react";

export type Theme = "light" | "dark";

const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function getInitialTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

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
