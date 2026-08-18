import "server-only";

import { DEVELOPER_LIST } from "@/features/developers/queries/developer-list-queries";
import type { DeveloperSummary } from "@/features/developers/types/developer-types";
import { runRead } from "@/lib/db/read";

export interface GetDevelopersOptions {
  q?: string;
  skillId?: string | null;
  limit?: number;
}

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 60;

export async function getDevelopers({
  q = "",
  skillId = null,
  limit = DEFAULT_LIMIT,
}: GetDevelopersOptions = {}): Promise<DeveloperSummary[]> {
  return runRead<DeveloperSummary>(
    DEVELOPER_LIST,
    {
      q: q.trim(),
      skillId: skillId || null,
      limit: Math.min(Math.max(1, limit), MAX_LIMIT),
    },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      title: String(row.title ?? ""),
      location: String(row.location ?? ""),
      yearsExperience: Number(row.yearsExperience ?? 0),
      avatarSeed: String(row.avatarSeed ?? row.id),
      skillCount: Number(row.skillCount ?? 0),
      projectCount: Number(row.projectCount ?? 0),
      collaboratorCount: Number(row.collaboratorCount ?? 0),
      topSkills: (row.topSkills as string[] | null) ?? [],
    }),
  );
}
