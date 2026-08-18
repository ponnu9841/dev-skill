import "server-only";

import {
  PROJECT_DOMAINS,
  PROJECT_LIST,
} from "@/features/projects/queries/project-list-queries";
import type {
  ProjectDomain,
  ProjectSummary,
} from "@/features/projects/types/project-types";
import { runRead } from "@/lib/db/read";

export interface GetProjectsOptions {
  q?: string;
  domainId?: string | null;
  limit?: number;
}

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 60;

export async function getProjects({
  q = "",
  domainId = null,
  limit = DEFAULT_LIMIT,
}: GetProjectsOptions = {}): Promise<ProjectSummary[]> {
  return runRead<ProjectSummary>(
    PROJECT_LIST,
    {
      q: q.trim(),
      domainId: domainId || null,
      limit: Math.min(Math.max(1, limit), MAX_LIMIT),
    },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      description: String(row.description ?? ""),
      status: String(row.status ?? ""),
      startedYear: Number(row.startedYear ?? 0),
      repoUrl: String(row.repoUrl ?? ""),
      domainId: row.domainId ? String(row.domainId) : null,
      domainName: row.domainName ? String(row.domainName) : null,
      technologyCount: Number(row.technologyCount ?? 0),
      topTechnologies: (row.topTechnologies as string[] | null) ?? [],
      teamSize: Number(row.teamSize ?? 0),
    }),
  );
}

export async function getProjectDomains(): Promise<ProjectDomain[]> {
  return runRead<ProjectDomain>(PROJECT_DOMAINS, {}, (row) => ({
    id: String(row.id),
    name: String(row.name),
    description: String(row.description ?? ""),
    projectCount: Number(row.projectCount ?? 0),
  }));
}
