import type { DialectOption } from "~/lib/parsePlan";

const OPTIONS: { value: DialectOption; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "postgres", label: "Postgres" },
  { value: "sqlite", label: "SQLite" },
];

interface DialectToggleProps {
  value: DialectOption;
  onChange: (value: DialectOption) => void;
}

export function DialectToggle({ value, onChange }: DialectToggleProps) {
  return (
    <div className="inline-flex rounded-lg border border-border p-1 text-sm" role="group" aria-label="Dialect">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`px-3 py-1.5 rounded-md transition-colors ${
            value === option.value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
