import "server-only";

import {
  TECHNOLOGY_ADOPTERS,
  TECHNOLOGY_NAME,
  TECHNOLOGY_PROFILE,
  TECHNOLOGY_PROJECTS,
} from "@/features/technologies/queries/technology-detail-queries";
import type {
  TechnologyAdopter,
  TechnologyDetail,
  TechnologyProfile,
  TechnologyProject,
} from "@/features/technologies/types/technology-types";
import { runRead, runReadOne } from "@/lib/db/read";

export async function getTechnologyName(
  id: string,
): Promise<{ name: string; description: string } | null> {
  return runReadOne(TECHNOLOGY_NAME, { id }, (row) => ({
    name: String(row.name),
    description: String(row.description ?? ""),
  }));
}

export async function getTechnologyDetail(
  id: string,
): Promise<TechnologyDetail | null> {
  const profile = await runReadOne<TechnologyProfile>(
    TECHNOLOGY_PROFILE,
    { id },
    (row) => ({
      id: String(row.id),
      name: String(row.name),
      category: String(row.category ?? ""),
      description: String(row.description ?? ""),
      developerCount: Number(row.developerCount ?? 0),
      projectCount: Number(row.projectCount ?? 0),
      relatedCount: Number(row.relatedCount ?? 0),
      avgProficiency: Number(row.avgProficiency ?? 0),
    }),
  );

  if (!profile) return null;

  const [adopters, projects] = await Promise.all([
    runRead<TechnologyAdopter>(TECHNOLOGY_ADOPTERS, { id }, (row) => ({
      id: String(row.id),
      name: String(row.name),
      title: String(row.title ?? ""),
      avatarSeed: String(row.avatarSeed ?? row.id),
      proficiency: Number(row.proficiency ?? 0),
      yearsUsed: Number(row.yearsUsed ?? 0),
    })),
    runRead<TechnologyProject>(TECHNOLOGY_PROJECTS, { id }, (row) => ({
      id: String(row.id),
      name: String(row.name),
      description: String(row.description ?? ""),
      status: String(row.status ?? ""),
      startedYear: Number(row.startedYear ?? 0),
      importance: String(row.importance ?? ""),
      domainId: row.domainId ? String(row.domainId) : null,
      domainName: row.domainName ? String(row.domainName) : null,
      teamSize: Number(row.teamSize ?? 0),
    })),
  ]);

  return { profile, adopters, projects };
}
