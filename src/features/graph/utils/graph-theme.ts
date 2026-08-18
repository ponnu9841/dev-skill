import type { GraphNodeLabel } from "@/features/graph/types/graph-types";

/**
 * Per-label styling. Kept as Tailwind classes rather than raw colours so the
 * graph inherits the same tokens as the rest of the app and follows the theme
 * automatically — one of the reasons this renders as SVG rather than canvas.
 */
export const NODE_STYLES: Record<
  GraphNodeLabel,
  { fill: string; stroke: string; swatch: string; label: string; radius: number }
> = {
  Developer: {
    fill: "fill-sky-500/20",
    stroke: "stroke-sky-500",
    swatch: "bg-sky-500",
    label: "Developer",
    radius: 11,
  },
  Technology: {
    fill: "fill-emerald-500/20",
    stroke: "stroke-emerald-500",
    swatch: "bg-emerald-500",
    label: "Technology",
    radius: 10,
  },
  Project: {
    fill: "fill-violet-500/20",
    stroke: "stroke-violet-500",
    swatch: "bg-violet-500",
    label: "Project",
    radius: 10,
  },
  Domain: {
    fill: "fill-amber-500/20",
    stroke: "stroke-amber-500",
    swatch: "bg-amber-500",
    label: "Domain",
    radius: 9,
  },
};

export const RELATIONSHIP_LABELS: Record<string, string> = {
  KNOWS: "knows",
  WORKED_ON: "worked on",
  COLLABORATED_WITH: "collaborated with",
  USES: "uses",
  BELONGS_TO: "belongs to",
  RELATED_TO: "related to",
};

/** Detail pages exist for these labels; Domain has no route of its own. */
export const ROUTE_BY_LABEL: Partial<Record<GraphNodeLabel, string>> = {
  Developer: "/developers",
  Technology: "/technologies",
  Project: "/projects",
};

export function nodeStyle(label: GraphNodeLabel) {
  return NODE_STYLES[label] ?? NODE_STYLES.Domain;
}
