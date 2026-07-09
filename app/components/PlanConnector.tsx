import type { PlanNode } from "~/lib/parsers/types";
import type { ColorMode } from "~/lib/colorScale";
import type { Finding } from "~/lib/smellDetector";
import { PlanNodeCard } from "~/components/PlanNodeCard";

export interface PlanConnectorSharedProps {
  colorMode: ColorMode;
  maxCostInTree: number;
  collapsedIds: Set<string>;
  onToggleCollapse: (id: string) => void;
  findingsByNodeId: Map<string, Finding[]>;
  registerRef: (id: string, el: HTMLElement | null) => void;
  highlightedId: string | null;
}

interface PlanConnectorProps extends PlanConnectorSharedProps {
  node: PlanNode;
}

export function PlanConnector({ node, ...shared }: PlanConnectorProps) {
  const collapsed = shared.collapsedIds.has(node.id);
  const findings = shared.findingsByNodeId.get(node.id) ?? [];

  return (
    <div className="flex flex-col items-start">
      <PlanNodeCard
        node={node}
        colorMode={shared.colorMode}
        maxCostInTree={shared.maxCostInTree}
        collapsed={collapsed}
        onToggleCollapse={() => shared.onToggleCollapse(node.id)}
        findings={findings}
        registerRef={shared.registerRef}
        highlighted={shared.highlightedId === node.id}
      />
      {!collapsed && node.children.length > 0 && (
        <div className="relative pl-8 mt-3 ml-4 border-l-2 border-border flex flex-col gap-3">
          {node.children.map((child) => (
            <div key={child.id} className="relative">
              <span className="absolute -left-8 top-4 w-8 border-t-2 border-border" aria-hidden="true" />
              <PlanConnector node={child} {...shared} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
