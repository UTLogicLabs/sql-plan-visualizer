import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { PlanNode } from "~/lib/parsers/types";
import type { ColorMode } from "~/lib/colorScale";
import { findMaxCost } from "~/lib/colorScale";
import type { Finding } from "~/lib/smellDetector";
import { PlanConnector } from "~/components/PlanConnector";

export interface PlanTreeHandle {
  scrollToNode: (id: string) => void;
}

interface PlanTreeProps {
  root: PlanNode;
  colorMode: ColorMode;
  findings: Finding[];
}

export const PlanTree = forwardRef<PlanTreeHandle, PlanTreeProps>(function PlanTree(
  { root, colorMode, findings },
  ref
) {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const nodeRefs = useRef(new Map<string, HTMLElement>());

  const maxCostInTree = useMemo(() => findMaxCost(root), [root]);

  const findingsByNodeId = useMemo(() => {
    const map = new Map<string, Finding[]>();
    for (const finding of findings) {
      const list = map.get(finding.affectedNodeId) ?? [];
      list.push(finding);
      map.set(finding.affectedNodeId, list);
    }
    return map;
  }, [findings]);

  useImperativeHandle(ref, () => ({
    scrollToNode(id: string) {
      const el = nodeRefs.current.get(id);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedId(id);
      setTimeout(() => setHighlightedId((current) => (current === id ? null : current)), 1500);
    },
  }));

  function toggleCollapse(id: string) {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function registerRef(id: string, el: HTMLElement | null) {
    if (el) nodeRefs.current.set(id, el);
    else nodeRefs.current.delete(id);
  }

  return (
    <div className="overflow-x-auto py-4">
      <PlanConnector
        node={root}
        colorMode={colorMode}
        maxCostInTree={maxCostInTree}
        collapsedIds={collapsedIds}
        onToggleCollapse={toggleCollapse}
        findingsByNodeId={findingsByNodeId}
        registerRef={registerRef}
        highlightedId={highlightedId}
      />
    </div>
  );
});
