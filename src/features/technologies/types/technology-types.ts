/**
 * Categories are a closed set in the graph model (mirrored from the seed's
 * TechnologyCategory union), so the filter chips render from this constant
 * rather than from a facet query whose options would collapse the moment a
 * filter narrowed the result set.
 */
export const TECHNOLOGY_CATEGORIES = [
  { id: "language", label: "Languages" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "database", label: "Databases" },
  { id: "infrastructure", label: "Infrastructure" },
  { id: "machine-learning", label: "Machine learning" },
] as const;

export function categoryLabel(id: string): string {
  return (
    TECHNOLOGY_CATEGORIES.find((category) => category.id === id)?.label ??
    id.replace("-", " ")
  );
}

export interface TechnologySummary {
  id: string;
  name: string;
  category: string;
  description: string;
  developerCount: number;
  projectCount: number;
  relatedCount: number;
}

export interface TechnologyProfile extends TechnologySummary {
  avgProficiency: number;
}

export interface TechnologyAdopter {
  id: string;
  name: string;
  title: string;
  avatarSeed: string;
  proficiency: number;
  yearsUsed: number;
}

export interface TechnologyProject {
  id: string;
  name: string;
  description: string;
  status: string;
  startedYear: number;
  importance: string;
  domainId: string | null;
  domainName: string | null;
  teamSize: number;
}

export interface TechnologyDetail {
  profile: TechnologyProfile;
  adopters: TechnologyAdopter[];
  projects: TechnologyProject[];
}

export interface DeclaredRelation {
  id: string;
  name: string;
  category: string;
  kind: string;
  strength: number;
  /** True when the edge points away from the technology being viewed. */
  isOutgoing: boolean;
}

export interface CoOccurringTechnology {
  id: string;
  name: string;
  category: string;
  sharedProjects: number;
}

export interface RelatedTechnologies {
  declared: DeclaredRelation[];
  coOccurring: CoOccurringTechnology[];
}
