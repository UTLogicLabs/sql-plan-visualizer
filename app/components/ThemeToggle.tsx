import { useTheme } from "~/hooks/useTheme";
import { Icon } from "~/components/Icon";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
    >
      <Icon name={theme === "dark" ? "Moon" : "Sun"} size={18} />
    </button>
  );
}
