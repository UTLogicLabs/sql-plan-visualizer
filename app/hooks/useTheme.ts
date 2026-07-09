import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    setThemeState(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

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
