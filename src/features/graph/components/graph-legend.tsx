"use client";

import { NODE_STYLES } from "@/features/graph/utils/graph-theme";
import type { GraphNodeLabel } from "@/features/graph/types/graph-types";
import { cn } from "@/lib/utils";

export function GraphLegend({ counts }: { counts: Map<string, number> }) {
  const entries = Object.entries(NODE_STYLES) as [
    GraphNodeLabel,
    (typeof NODE_STYLES)[GraphNodeLabel],
  ][];

  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {entries.map(([label, style]) => {
        const count = counts.get(label) ?? 0;
        return (
          <li
            key={label}
            className={cn(
              "flex items-center gap-2 text-xs",
              count === 0 && "opacity-40",
            )}
          >
            <span
              className={cn("size-2.5 rounded-full", style.swatch)}
              aria-hidden="true"
            />
            <span>{style.label}</span>
            <span className="text-muted-foreground tabular-nums">{count}</span>
          </li>
        );
      })}
    </ul>
  );
}
