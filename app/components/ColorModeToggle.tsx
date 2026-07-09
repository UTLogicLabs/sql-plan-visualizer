import type { ColorMode } from "~/lib/colorScale";

interface ColorModeToggleProps {
  mode: ColorMode;
  onChange: (mode: ColorMode) => void;
  mismatchAvailable: boolean;
}

export function ColorModeToggle({ mode, onChange, mismatchAvailable }: ColorModeToggleProps) {
  return (
    <div className="inline-flex rounded-lg border border-border p-1 text-sm" role="group" aria-label="Color mode">
      <button
        type="button"
        onClick={() => onChange("cost")}
        className={`px-3 py-1.5 rounded-md transition-colors ${
          mode === "cost" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        Cost
      </button>
      <button
        type="button"
        onClick={() => mismatchAvailable && onChange("mismatch")}
        disabled={!mismatchAvailable}
        title={mismatchAvailable ? undefined : "No actual row counts in this plan (needs ANALYZE)"}
        className={`px-3 py-1.5 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
          mode === "mismatch" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        Est. vs Actual
      </button>
    </div>
  );
}
