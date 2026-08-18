export type TechnologyCategory =
  | "language"
  | "frontend"
  | "backend"
  | "database"
  | "infrastructure"
  | "machine-learning";

export type RelationKind = "alternative" | "complements" | "builds_on";
export type ProjectStatus = "active" | "maintenance" | "archived";
export type TechImportance = "core" | "supporting";

export interface DomainSeed {
  id: string;
  name: string;
  description: string;
}

export interface TechnologySeed {
  id: string;
  name: string;
  category: TechnologyCategory;
  description: string;
}

export interface TechnologyRelationSeed {
  from: string;
  to: string;
  kind: RelationKind;
  strength: number;
}

export interface ProjectSeed {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  startedYear: number;
  repoUrl: string;
  domain: string;
  technologies: { id: string; importance: TechImportance }[];
}

export interface DeveloperSeed {
  id: string;
  name: string;
  title: string;
  location: string;
  yearsExperience: number;
  bio: string;
  avatarSeed: string;
  skills: { id: string; proficiency: number; yearsUsed: number }[];
  projects: {
    id: string;
    role: string;
    fromYear: number;
    toYear: number | null;
    contributions: string;
  }[];
}
