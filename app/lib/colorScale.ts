import type { PlanNode } from "~/lib/parsers/types";
import { walkPlanTree } from "~/lib/parsers/types";

export type ColorMode = "cost" | "mismatch";

export function findMaxCost(root: PlanNode): number {
  let max = 0;
  walkPlanTree(root, (node) => {
    if (node.estimatedCost && node.estimatedCost.total > max) {
      max = node.estimatedCost.total;
    }
  });
  return max;
}

const MUTED_COLOR = "oklch(90% 0.01 260)";

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Cheap -> expensive, interpolated within the primary hue family (260). */
export function costToColor(node: PlanNode, maxCostInTree: number): string {
  const cost = node.estimatedCost?.total;
  if (cost === undefined || maxCostInTree <= 0) return MUTED_COLOR;

  const t = clamp01(cost / maxCostInTree);
  const lightness = lerp(90, 55, t);
  const chroma = lerp(0.02, 0.18, t);
  return `oklch(${lightness.toFixed(1)}% ${chroma.toFixed(3)} 260)`;
}

export interface MismatchInfo {
  factor: number;
  bucket: "success" | "warning" | "danger";
}

export function computeMismatch(node: PlanNode): MismatchInfo | null {
  const estimated = node.estimatedRows;
  const actual = node.actualRows;
  if (estimated === undefined || actual === undefined || estimated <= 0) return null;

  const ratio = actual / estimated;
  const factor = Math.max(ratio, ratio > 0 ? 1 / ratio : Infinity);

  if (factor < 3) return { factor, bucket: "success" };
  if (factor < 10) return { factor, bucket: "warning" };
  return { factor, bucket: "danger" };
}

const BUCKET_HUES: Record<MismatchInfo["bucket"], number> = {
  success: 145,
  warning: 80,
  danger: 25,
};

const BUCKET_RANGES: Record<MismatchInfo["bucket"], [number, number]> = {
  success: [1, 3],
  warning: [3, 10],
  danger: [10, 50],
};

/** Rows estimated vs. actual, bucketed into success/warning/danger hues. */
export function mismatchToColor(node: PlanNode): string {
  const info = computeMismatch(node);
  if (!info) return MUTED_COLOR;

  const [min, max] = BUCKET_RANGES[info.bucket];
  const t = clamp01((Math.min(info.factor, max) - min) / (max - min));
  const lightness = lerp(85, 50, t);
  const chroma = lerp(0.05, 0.2, t);
  return `oklch(${lightness.toFixed(1)}% ${chroma.toFixed(3)} ${BUCKET_HUES[info.bucket]})`;
}
