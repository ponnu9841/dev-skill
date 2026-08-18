import "server-only";

import { TECHNOLOGY_LIST } from "@/features/technologies/queries/technology-list-queries";
import type { TechnologySummary } from "@/features/technologies/types/technology-types";
import { runRead } from "@/lib/db/read";

export interface GetTechnologiesOptions {
  q?: string;
  category?: string | null;
  limit?: number;
}

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 60;

export async function getTechnologies({
  q = "",
  category = null,
  limit = DEFAULT_LIMIT,
}: GetTechnologiesOptions = {}): Promise<TechnologySummary[]> {
  return runRead<TechnologySummary>(
    TECHNOLOGY_LIST,
    {
      q: q.trim(),
      category: category || null,
      limit: Math.min(Math.max(1, limit), MAX_LIMIT),
    },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      category: String(row.category ?? ""),
      description: String(row.description ?? ""),
      developerCount: Number(row.developerCount ?? 0),
      projectCount: Number(row.projectCount ?? 0),
      relatedCount: Number(row.relatedCount ?? 0),
    }),
  );
}
