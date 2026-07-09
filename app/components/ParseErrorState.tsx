import { EXAMPLE_POSTGRES_PLAN, EXAMPLE_SQLITE_PLAN } from "~/lib/examplePlans";

interface ParseErrorStateProps {
  message: string;
  lineNumber?: number;
  rawLine?: string;
  onLoadExample: (text: string, dialect: "postgres" | "sqlite") => void;
}

export function ParseErrorState({ message, lineNumber, rawLine, onLoadExample }: ParseErrorStateProps) {
  return (
    <div className="rounded-lg border border-danger/40 bg-danger/5 p-4">
      <p className="font-medium text-danger">Couldn&apos;t parse this plan</p>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      {lineNumber !== undefined && (
        <p className="mt-1 text-sm text-muted-foreground">
          Line {lineNumber}
          {rawLine ? `: "${rawLine}"` : ""}
        </p>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs font-semibold text-muted-foreground">Postgres looks like</p>
          <pre className="mt-1 overflow-x-auto text-xs font-mono">
            Seq Scan on orders (cost=0.00..18584.00 rows=49821 width=48){"\n"}
            (actual time=0.012..45.678 rows=49821 loops=1)
          </pre>
          <button
            type="button"
            onClick={() => onLoadExample(EXAMPLE_POSTGRES_PLAN, "postgres")}
            className="mt-2 text-sm text-primary hover:underline"
          >
            Load example
          </button>
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs font-semibold text-muted-foreground">SQLite looks like</p>
          <pre className="mt-1 overflow-x-auto text-xs font-mono">
            QUERY PLAN{"\n"}
            |--SCAN TABLE orders
          </pre>
          <button
            type="button"
            onClick={() => onLoadExample(EXAMPLE_SQLITE_PLAN, "sqlite")}
            className="mt-2 text-sm text-primary hover:underline"
          >
            Load example
          </button>
        </div>
      </div>
    </div>
  );
}
