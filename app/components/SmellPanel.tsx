import type { Finding, Severity } from "~/lib/smellDetector";

const SEVERITY_CLASSES: Record<Severity, string> = {
  danger: "border-l-danger",
  warning: "border-l-warning",
  info: "border-l-muted-foreground/40",
};

interface SmellPanelProps {
  findings: Finding[];
  onSelectFinding: (nodeId: string) => void;
}

export function SmellPanel({ findings, onSelectFinding }: SmellPanelProps) {
  if (findings.length === 0) {
    return (
      <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
        No smells detected in this plan.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border divide-y divide-border">
      {findings.map((finding) => (
        <button
          key={finding.id}
          type="button"
          onClick={() => onSelectFinding(finding.affectedNodeId)}
          className={`w-full text-left px-4 py-3 border-l-4 hover:bg-muted transition-colors ${SEVERITY_CLASSES[finding.severity]}`}
        >
          <p className="text-sm">{finding.message}</p>
          {finding.suggestion && (
            <p className="mt-1 text-sm font-medium text-primary">{finding.suggestion}</p>
          )}
        </button>
      ))}
    </div>
  );
}
