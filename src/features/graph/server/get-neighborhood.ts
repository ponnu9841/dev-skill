import "server-only";

import {
  GRAPH_NODE_SEARCH,
  MAX_DEPTH,
  MIN_DEPTH,
  NEIGHBORHOOD_LINKS,
  neighborhoodNodesQuery,
} from "@/features/graph/queries/neighborhood-queries";
import type {
  GraphLink,
  GraphNeighborhood,
  GraphNode,
  GraphNodeLabel,
  GraphSearchResult,
} from "@/features/graph/types/graph-types";
import { runRead } from "@/lib/db/read";

const NODE_LIMIT = 200;

/** The secondary line differs per label; the query returns all three candidates. */
function detailFor(label: string, row: Record<string, unknown>): string | null {
  if (label === "Developer") return row.title ? String(row.title) : null;
  if (label === "Technology") return row.category ? String(row.category) : null;
  if (label === "Project") return row.status ? String(row.status) : null;
  return null;
}

export function clampDepth(depth: number): number {
  if (!Number.isFinite(depth)) return MIN_DEPTH;
  return Math.min(Math.max(Math.trunc(depth), MIN_DEPTH), MAX_DEPTH);
}

export async function getNeighborhood(
  nodeId: string,
  requestedDepth: number,
): Promise<GraphNeighborhood | null> {
  const depth = clampDepth(requestedDepth);

  const nodes = await runRead<GraphNode>(
    neighborhoodNodesQuery(depth),
    { nodeId, limit: NODE_LIMIT },
    (row) => {
      const label = String(row.label ?? "") as GraphNodeLabel;
      return {
        id: String(row.id),
        label,
        name: String(row.name ?? row.id),
        detail: detailFor(label, row),
      };
    },
  );

  // An unknown id matches nothing at all, which is a 404 rather than an empty graph.
  if (nodes.length === 0) return null;

  const ids = nodes.map((node) => node.id);

  const links = await runRead<GraphLink>(NEIGHBORHOOD_LINKS, { ids }, (row) => ({
    source: String(row.source),
    target: String(row.target),
    type: String(row.type),
  }));

  return {
    focusId: nodeId,
    depth,
    nodes,
    links,
    truncated: nodes.length >= NODE_LIMIT,
  };
}

export async function searchGraphNodes(
  q = "",
  limit = 12,
): Promise<GraphSearchResult[]> {
  return runRead<GraphSearchResult>(
    GRAPH_NODE_SEARCH,
    { q: q.trim(), limit: Math.min(Math.max(1, limit), 50) },
    (row) => ({
      id: String(row.id),
      name: String(row.name ?? row.id),
      label: String(row.label ?? "") as GraphNodeLabel,
      degree: Number(row.degree ?? 0),
    }),
  );
}
