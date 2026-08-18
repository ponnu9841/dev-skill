import "server-only";

import {
  CO_OCCURRING_TECHNOLOGIES,
  DECLARED_RELATIONS,
} from "@/features/technologies/queries/technology-graph-queries";
import type {
  CoOccurringTechnology,
  DeclaredRelation,
  RelatedTechnologies,
} from "@/features/technologies/types/technology-types";
import { runRead } from "@/lib/db/read";

const MAX_LIMIT = 20;

export async function getRelatedTechnologies(
  id: string,
  limit = 8,
): Promise<RelatedTechnologies> {
  const bounded = Math.min(Math.max(1, limit), MAX_LIMIT);

  const [declared, coOccurring] = await Promise.all([
    runRead<DeclaredRelation>(DECLARED_RELATIONS, { id, limit: bounded }, (row) => ({
      id: String(row.id),
      name: String(row.name),
      category: String(row.category ?? ""),
      kind: String(row.kind ?? ""),
      strength: Number(row.strength ?? 0),
      isOutgoing: Boolean(row.isOutgoing),
    })),
    runRead<CoOccurringTechnology>(
      CO_OCCURRING_TECHNOLOGIES,
      { id, limit: bounded },
      (row) => ({
        id: String(row.id),
        name: String(row.name),
        category: String(row.category ?? ""),
        sharedProjects: Number(row.sharedProjects ?? 0),
      }),
    ),
  ]);

  return { declared, coOccurring };
}
