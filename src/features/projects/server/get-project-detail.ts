import "server-only";

import {
  PROJECT_NAME,
  PROJECT_PROFILE,
  PROJECT_TEAM,
  PROJECT_TECHNOLOGIES,
} from "@/features/projects/queries/project-detail-queries";
import type {
  ProjectContributor,
  ProjectDetail,
  ProjectProfile,
  ProjectTechnology,
} from "@/features/projects/types/project-types";
import { runRead, runReadOne } from "@/lib/db/read";

export async function getProjectName(
  id: string,
): Promise<{ name: string; description: string } | null> {
  return runReadOne(PROJECT_NAME, { id }, (row) => ({
    name: String(row.name),
    description: String(row.description ?? ""),
  }));
}

export async function getProjectDetail(id: string): Promise<ProjectDetail | null> {
  const profile = await runReadOne<ProjectProfile>(
    PROJECT_PROFILE,
    { id },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      description: String(row.description ?? ""),
      status: String(row.status ?? ""),
      startedYear: Number(row.startedYear ?? 0),
      repoUrl: String(row.repoUrl ?? ""),
      domainId: row.domainId ? String(row.domainId) : null,
      domainName: row.domainName ? String(row.domainName) : null,
      domainDescription: row.domainDescription ? String(row.domainDescription) : null,
      technologyCount: Number(row.technologyCount ?? 0),
      teamSize: Number(row.teamSize ?? 0),
    }),
  );

  if (!profile) return null;

  const [technologies, team] = await Promise.all([
    runRead<ProjectTechnology>(PROJECT_TECHNOLOGIES, { id }, (row) => ({
      id: String(row.id),
      name: String(row.name),
      category: String(row.category ?? ""),
      importance: String(row.importance ?? ""),
      developerCount: Number(row.developerCount ?? 0),
    })),
    runRead<ProjectContributor>(PROJECT_TEAM, { id }, (row) => ({
      id: String(row.id),
      name: String(row.name),
      title: String(row.title ?? ""),
      avatarSeed: String(row.avatarSeed ?? row.id),
      role: String(row.role ?? ""),
      fromYear: Number(row.fromYear ?? 0),
      toYear: row.toYear === null || row.toYear === undefined ? null : Number(row.toYear),
      contributions: String(row.contributions ?? ""),
    })),
  ]);

  return { profile, technologies, team };
}
