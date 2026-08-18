export interface DeveloperSummary {
  id: string;
  name: string;
  title: string;
  location: string;
  yearsExperience: number;
  avatarSeed: string;
  skillCount: number;
  projectCount: number;
  collaboratorCount: number;
  /** Highest-proficiency skills first, for the card preview. */
  topSkills: string[];
}

export interface DeveloperProfile {
  id: string;
  name: string;
  title: string;
  location: string;
  yearsExperience: number;
  bio: string;
  avatarSeed: string;
  skillCount: number;
  projectCount: number;
  collaboratorCount: number;
}

export interface DeveloperSkill {
  id: string;
  name: string;
  category: string;
  proficiency: number;
  yearsUsed: number;
}

export interface DeveloperProject {
  id: string;
  name: string;
  description: string;
  status: string;
  startedYear: number;
  role: string;
  fromYear: number;
  toYear: number | null;
  contributions: string;
  domainId: string | null;
  domainName: string | null;
  technologyCount: number;
}

export interface DeveloperCollaborator {
  id: string;
  name: string;
  title: string;
  avatarSeed: string;
  projectCount: number;
  sharedProjects: string[];
}

/**
 * Profile, skills, projects and collaborators arrive together: they are one
 * traversal from the same anchor node and are always rendered together.
 */
export interface DeveloperDetail {
  profile: DeveloperProfile;
  skills: DeveloperSkill[];
  projects: DeveloperProject[];
  collaborators: DeveloperCollaborator[];
}

export interface DeveloperMatch {
  id: string;
  name: string;
  title: string;
  avatarSeed: string;
  sharedCount: number;
  similarity: number;
  sharedSkills: string[];
}

export interface SkillRecommendation {
  id: string;
  name: string;
  category: string;
  peerCount: number;
  avgProficiency: number;
}
