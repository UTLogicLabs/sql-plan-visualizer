import { useRef, useState } from "react";
import type { DialectOption } from "~/lib/parsePlan";
import { usePlanState } from "~/hooks/usePlanState";
import { detectSmells } from "~/lib/smellDetector";
import { PasteInput } from "~/components/PasteInput";
import { DialectToggle } from "~/components/DialectToggle";
import { ColorModeToggle } from "~/components/ColorModeToggle";
import { ParseErrorState } from "~/components/ParseErrorState";
import { PlanTree, type PlanTreeHandle } from "~/components/PlanTree";
import { SmellPanel } from "~/components/SmellPanel";
import { ShareButton } from "~/components/ShareButton";
import type { ColorMode } from "~/lib/colorScale";

interface PlanViewerProps {
  initialRawText?: string;
  initialDialect?: DialectOption;
  showShareButton?: boolean;
}

export function PlanViewer({
  initialRawText = "",
  initialDialect = "auto",
  showShareButton = true,
}: PlanViewerProps) {
  const { rawText, setRawText, dialect, setDialect, result, error } = usePlanState(
    initialRawText,
    initialDialect
  );
  const [colorMode, setColorMode] = useState<ColorMode>("cost");
  const treeRef = useRef<PlanTreeHandle>(null);

  const findings = result ? detectSmells(result.root, result.dialect, result.hasActualStats) : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <DialectToggle value={dialect} onChange={setDialect} />
          {result && showShareButton && <ShareButton rawText={rawText} dialect={result.dialect} />}
        </div>
        <PasteInput value={rawText} onChange={setRawText} />
      </div>

      {error && (
        <ParseErrorState
          message={error.message}
          lineNumber={error.lineNumber}
          rawLine={error.rawLine}
          onLoadExample={(text, exampleDialect) => {
            setRawText(text);
            setDialect(exampleDialect);
          }}
        />
      )}

      {result && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <ColorModeToggle mode={colorMode} onChange={setColorMode} mismatchAvailable={result.hasActualStats} />
            {(result.planningTimeMs !== undefined || result.executionTimeMs !== undefined) && (
              <div className="text-sm text-muted-foreground font-mono">
                {result.planningTimeMs !== undefined && <span>planning={result.planningTimeMs}ms </span>}
                {result.executionTimeMs !== undefined && <span>execution={result.executionTimeMs}ms</span>}
              </div>
            )}
          </div>

          {findings.length > 0 && (
            <SmellPanel findings={findings} onSelectFinding={(nodeId) => treeRef.current?.scrollToNode(nodeId)} />
          )}

          <PlanTree ref={treeRef} root={result.root} colorMode={colorMode} findings={findings} />
        </div>
      )}
    </div>
  );
}
