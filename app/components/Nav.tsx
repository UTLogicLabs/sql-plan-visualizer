import { Link } from "react-router";
import { ThemeToggle } from "~/components/ThemeToggle";

export function Nav() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border">
      <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-semibold tracking-tight">
          SQL Plan Visualizer
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
