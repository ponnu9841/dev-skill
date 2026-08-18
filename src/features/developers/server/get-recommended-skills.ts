import "server-only";

import { RECOMMENDED_SKILLS } from "@/features/developers/queries/developer-graph-queries";
import type { SkillRecommendation } from "@/features/developers/types/developer-types";
import { runRead } from "@/lib/db/read";

const MAX_LIMIT = 20;

export async function getRecommendedSkills(
  id: string,
  limit = 8,
): Promise<SkillRecommendation[]> {
  return runRead<SkillRecommendation>(
    RECOMMENDED_SKILLS,
    { id, limit: Math.min(Math.max(1, limit), MAX_LIMIT) },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      category: String(row.category ?? ""),
      peerCount: Number(row.peerCount ?? 0),
      avgProficiency: Number(row.avgProficiency ?? 0),
    }),
  );
}
