interface PasteInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function PasteInput({ value, onChange }: PasteInputProps) {
  return (
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Paste EXPLAIN ANALYZE (Postgres) or EXPLAIN QUERY PLAN (SQLite) output here..."
      rows={10}
      spellCheck={false}
      className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
    />
  );
}
