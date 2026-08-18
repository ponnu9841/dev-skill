import "server-only";

import { RELATED_PROJECTS } from "@/features/projects/queries/project-graph-queries";
import type { RelatedProject } from "@/features/projects/types/project-types";
import { runRead } from "@/lib/db/read";

const MAX_LIMIT = 20;

export async function getRelatedProjects(
  id: string,
  limit = 6,
): Promise<RelatedProject[]> {
  return runRead<RelatedProject>(
    RELATED_PROJECTS,
    { id, limit: Math.min(Math.max(1, limit), MAX_LIMIT) },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      status: String(row.status ?? ""),
      domainName: row.domainName ? String(row.domainName) : null,
      sharedTechnologies: (row.sharedTechnologies as string[] | null) ?? [],
      sharedCount: Number(row.sharedCount ?? 0),
      sharedPeople: Number(row.sharedPeople ?? 0),
    }),
  );
}
