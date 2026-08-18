import "server-only";

import {
  DEVELOPER_COLLABORATORS,
  DEVELOPER_NAME,
  DEVELOPER_PROFILE,
  DEVELOPER_PROJECTS,
  DEVELOPER_SKILLS,
} from "@/features/developers/queries/developer-detail-queries";
import type {
  DeveloperCollaborator,
  DeveloperDetail,
  DeveloperProfile,
  DeveloperProject,
  DeveloperSkill,
} from "@/features/developers/types/developer-types";
import { runRead, runReadOne } from "@/lib/db/read";

/** Minimal lookup for `generateMetadata`, which needs a title and nothing more. */
export async function getDeveloperName(
  id: string,
): Promise<{ name: string; title: string } | null> {
  return runReadOne(DEVELOPER_NAME, { id }, (row) => ({
    name: String(row.name),
    title: String(row.title ?? ""),
  }));
}

export async function getDeveloperDetail(
  id: string,
): Promise<DeveloperDetail | null> {
  const profile = await runReadOne<DeveloperProfile>(
    DEVELOPER_PROFILE,
    { id },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      title: String(row.title ?? ""),
      location: String(row.location ?? ""),
      yearsExperience: Number(row.yearsExperience ?? 0),
      bio: String(row.bio ?? ""),
      avatarSeed: String(row.avatarSeed ?? row.id),
      skillCount: Number(row.skillCount ?? 0),
      projectCount: Number(row.projectCount ?? 0),
      collaboratorCount: Number(row.collaboratorCount ?? 0),
    }),
  );

  // Resolve identity first: without this, a bad id would return an empty shell
  // of zero skills and zero projects instead of an honest 404.
  if (!profile) return null;

  const [skills, projects, collaborators] = await Promise.all([
    runRead<DeveloperSkill>(DEVELOPER_SKILLS, { id }, (row) => ({
      id: String(row.id),
      name: String(row.name),
      category: String(row.category ?? ""),
      proficiency: Number(row.proficiency ?? 0),
      yearsUsed: Number(row.yearsUsed ?? 0),
    })),
    runRead<DeveloperProject>(DEVELOPER_PROJECTS, { id }, (row) => ({
      id: String(row.id),
      name: String(row.name),
      description: String(row.description ?? ""),
      status: String(row.status ?? ""),
      startedYear: Number(row.startedYear ?? 0),
      role: String(row.role ?? ""),
      fromYear: Number(row.fromYear ?? 0),
      toYear: row.toYear === null || row.toYear === undefined ? null : Number(row.toYear),
      contributions: String(row.contributions ?? ""),
      domainId: row.domainId ? String(row.domainId) : null,
      domainName: row.domainName ? String(row.domainName) : null,
      technologyCount: Number(row.technologyCount ?? 0),
    })),
    runRead<DeveloperCollaborator>(DEVELOPER_COLLABORATORS, { id }, (row) => ({
      id: String(row.id),
      name: String(row.name),
      title: String(row.title ?? ""),
      avatarSeed: String(row.avatarSeed ?? row.id),
      projectCount: Number(row.projectCount ?? 0),
      sharedProjects: (row.sharedProjects as string[] | null) ?? [],
    })),
  ]);

  return { profile, skills, projects, collaborators };
}
