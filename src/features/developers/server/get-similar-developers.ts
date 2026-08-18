import "server-only";

import { SIMILAR_DEVELOPERS } from "@/features/developers/queries/developer-graph-queries";
import type { DeveloperMatch } from "@/features/developers/types/developer-types";
import { runRead } from "@/lib/db/read";

const MAX_LIMIT = 20;

export async function getSimilarDevelopers(
  id: string,
  limit = 6,
): Promise<DeveloperMatch[]> {
  return runRead<DeveloperMatch>(
    SIMILAR_DEVELOPERS,
    { id, limit: Math.min(Math.max(1, limit), MAX_LIMIT) },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      title: String(row.title ?? ""),
      avatarSeed: String(row.avatarSeed ?? row.id),
      sharedCount: Number(row.sharedCount ?? 0),
      similarity: Number(row.similarity ?? 0),
      sharedSkills: (row.sharedSkills as string[] | null) ?? [],
    }),
  );
}
