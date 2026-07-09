import type { PlanNode } from "~/lib/parsers/types";
import { countDescendants } from "~/lib/parsers/types";
import type { ColorMode } from "~/lib/colorScale";
import { costToColor, mismatchToColor } from "~/lib/colorScale";
import type { Finding } from "~/lib/smellDetector";
import { SmellBadge } from "~/components/SmellBadge";

interface PlanNodeCardProps {
  node: PlanNode;
  colorMode: ColorMode;
  maxCostInTree: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  findings: Finding[];
  registerRef: (id: string, el: HTMLElement | null) => void;
  highlighted: boolean;
}

export function PlanNodeCard({
  node,
  colorMode,
  maxCostInTree,
  collapsed,
  onToggleCollapse,
  findings,
  registerRef,
  highlighted,
}: PlanNodeCardProps) {
  const swatch = colorMode === "cost" ? costToColor(node, maxCostInTree) : mismatchToColor(node);
  const hasChildren = node.children.length > 0;
  const hiddenCount = collapsed ? countDescendants(node) : 0;

  return (
    <div
      ref={(el) => registerRef(node.id, el)}
      style={{ borderLeftColor: swatch }}
      className={`inline-flex flex-col gap-1 rounded-lg border border-border border-l-4 bg-background px-3 py-2 text-sm shadow-sm transition-shadow ${
        highlighted ? "ring-2 ring-primary" : ""
      }`}
    >
      <div className="flex items-center gap-2">
        {hasChildren && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand" : "Collapse"}
            className="text-muted-foreground hover:text-foreground"
          >
            {collapsed ? "▶" : "▼"}
          </button>
        )}
        <span className="font-semibold">{node.operation}</span>
        {node.relationName && (
          <span className="text-muted-foreground">on {node.relationName}</span>
        )}
        {node.indexName && (
          <span className="text-secondary text-xs">using {node.indexName}</span>
        )}
        {findings.map((finding) => (
          <SmellBadge key={finding.id} finding={finding} />
        ))}
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-xs text-muted-foreground">
        {node.estimatedCost && (
          <span>
            cost={node.estimatedCost.startup.toFixed(2)}..{node.estimatedCost.total.toFixed(2)}
          </span>
        )}
        {node.estimatedRows !== undefined && <span>est rows={node.estimatedRows.toLocaleString()}</span>}
        {node.actualRows !== undefined && <span>actual rows={node.actualRows.toLocaleString()}</span>}
        {node.actualLoops !== undefined && node.actualLoops !== 1 && (
          <span>loops={node.actualLoops}</span>
        )}
        {node.actualTimeMs && (
          <span>
            time={node.actualTimeMs.startup.toFixed(2)}..{node.actualTimeMs.total.toFixed(2)}ms
          </span>
        )}
      </div>

      {node.filter && <div className="font-mono text-xs text-muted-foreground">{node.filter}</div>}

      {collapsed && hiddenCount > 0 && (
        <div className="text-xs text-muted-foreground">{hiddenCount} nodes hidden</div>
      )}
    </div>
  );
}
