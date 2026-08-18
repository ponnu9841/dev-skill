import { developers } from "@/scripts/seed/data/developers";
import { domains } from "@/scripts/seed/data/domains";
import { projects } from "@/scripts/seed/data/projects";
import { technologies } from "@/scripts/seed/data/technologies";
import { technologyRelations } from "@/scripts/seed/data/technology-relations";

/**
 * Cross-checks the seed dataset before a single write is issued.
 *
 * A dangling id would otherwise fail silently: `MATCH ... MERGE` simply creates
 * nothing when one side is missing, leaving a quietly incomplete graph.
 */
export function validateSeedData(): string[] {
  const errors: string[] = [];

  const domainIds = new Set(domains.map((d) => d.id));
  const techIds = new Set(technologies.map((t) => t.id));
  const projectIds = new Set(projects.map((p) => p.id));
  const devIds = new Set(developers.map((d) => d.id));

  const assertUnique = (label: string, ids: string[], unique: Set<string>) => {
    if (ids.length !== unique.size) {
      const seen = new Set<string>();
      const dupes = ids.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
      errors.push(`${label}: duplicate id(s) ${[...new Set(dupes)].join(", ")}`);
    }
  };

  assertUnique("Domain", domains.map((d) => d.id), domainIds);
  assertUnique("Technology", technologies.map((t) => t.id), techIds);
  assertUnique("Project", projects.map((p) => p.id), projectIds);
  assertUnique("Developer", developers.map((d) => d.id), devIds);

  const projectById = new Map(projects.map((p) => [p.id, p]));

  for (const relation of technologyRelations) {
    if (!techIds.has(relation.from)) errors.push(`RELATED_TO: unknown technology "${relation.from}"`);
    if (!techIds.has(relation.to)) errors.push(`RELATED_TO: unknown technology "${relation.to}"`);
    if (relation.from === relation.to) errors.push(`RELATED_TO: self-loop on "${relation.from}"`);
  }

  for (const project of projects) {
    if (!domainIds.has(project.domain)) {
      errors.push(`${project.id}: unknown domain "${project.domain}"`);
    }
    if (project.technologies.length === 0) {
      errors.push(`${project.id}: has no technologies`);
    }
    for (const tech of project.technologies) {
      if (!techIds.has(tech.id)) errors.push(`${project.id}: unknown technology "${tech.id}"`);
    }
  }

  for (const developer of developers) {
    if (developer.skills.length === 0) errors.push(`${developer.id}: has no skills`);
    if (developer.projects.length === 0) errors.push(`${developer.id}: has no projects`);

    for (const s of developer.skills) {
      if (!techIds.has(s.id)) errors.push(`${developer.id}: unknown skill "${s.id}"`);
      if (s.proficiency < 1 || s.proficiency > 5) {
        errors.push(`${developer.id}: proficiency for "${s.id}" out of range (${s.proficiency})`);
      }
      if (s.yearsUsed > developer.yearsExperience) {
        errors.push(
          `${developer.id}: yearsUsed for "${s.id}" (${s.yearsUsed}) exceeds yearsExperience (${developer.yearsExperience})`,
        );
      }
    }

    for (const p of developer.projects) {
      const project = projectById.get(p.id);
      if (!project) {
        errors.push(`${developer.id}: unknown project "${p.id}"`);
        continue;
      }
      if (p.fromYear < project.startedYear) {
        errors.push(
          `${developer.id}: joined "${p.id}" in ${p.fromYear}, before it started (${project.startedYear})`,
        );
      }
      if (p.toYear !== null && p.toYear < p.fromYear) {
        errors.push(`${developer.id}: "${p.id}" ends (${p.toYear}) before it starts (${p.fromYear})`);
      }
    }
  }

  // Every project needs a team, otherwise it is unreachable by traversal.
  const staffed = new Set(developers.flatMap((d) => d.projects.map((p) => p.id)));
  for (const project of projects) {
    if (!staffed.has(project.id)) errors.push(`${project.id}: no developer worked on it`);
  }

  return errors;
}
