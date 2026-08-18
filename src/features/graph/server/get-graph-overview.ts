import "server-only";

import { runRead } from "@/lib/db/read";
import {
  NODE_COUNTS_BY_LABEL,
  RELATIONSHIP_COUNTS_BY_TYPE,
  TOP_TECHNOLOGIES,
} from "@/features/graph/queries/overview-queries";
import type {
  GraphOverview,
  TopTechnology,
} from "@/features/graph/types/graph-types";

interface LabelCount {
  label: string;
  total: number;
}

interface TypeCount {
  type: string;
  total: number;
}

function toLookup(rows: { label?: string; type?: string; total: unknown }[]) {
  const lookup = new Map<string, number>();
  for (const row of rows) {
    const key = row.label ?? row.type;
    if (key) lookup.set(key, Number(row.total ?? 0));
  }
  return lookup;
}

export async function getGraphOverview(
  topTechnologyLimit = 8,
): Promise<GraphOverview> {
  const [nodeRows, relationshipRows, topTechnologies] = await Promise.all([
    runRead(NODE_COUNTS_BY_LABEL, {}, (row) => (row.counts ?? []) as LabelCount[]),
    runRead(
      RELATIONSHIP_COUNTS_BY_TYPE,
      {},
      (row) => (row.counts ?? []) as TypeCount[],
    ),
    runRead<TopTechnology>(
      TOP_TECHNOLOGIES,
      { limit: topTechnologyLimit },
      (row) => ({
        id: String(row.id),
        name: String(row.name),
        category: String(row.category),
        developerCount: Number(row.developerCount ?? 0),
        projectCount: Number(row.projectCount ?? 0),
      }),
    ),
  ]);

  const nodes = toLookup(nodeRows[0] ?? []);
  const relationships = toLookup(relationshipRows[0] ?? []);

  return {
    counts: {
      developers: nodes.get("Developer") ?? 0,
      technologies: nodes.get("Technology") ?? 0,
      projects: nodes.get("Project") ?? 0,
      domains: nodes.get("Domain") ?? 0,
      skillEdges: relationships.get("KNOWS") ?? 0,
      collaborations: relationships.get("COLLABORATED_WITH") ?? 0,
      projectContributions: relationships.get("WORKED_ON") ?? 0,
    },
    topTechnologies,
  };
}
