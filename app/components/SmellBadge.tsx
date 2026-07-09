import type { Finding, Severity } from "~/lib/smellDetector";

const SEVERITY_CLASSES: Record<Severity, string> = {
  danger: "bg-danger text-danger-foreground",
  warning: "bg-warning text-warning-foreground",
  info: "bg-muted text-muted-foreground",
};

export function SmellBadge({ finding }: { finding: Finding }) {
  return (
    <span
      title={finding.suggestion ? `${finding.message} ${finding.suggestion}` : finding.message}
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ${SEVERITY_CLASSES[finding.severity]}`}
    >
      {finding.ruleId === "missing-index-candidate" ? "index?" : "!"}
    </span>
  );
}
