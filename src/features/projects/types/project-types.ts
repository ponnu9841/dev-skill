export interface ProjectDomain {
  id: string;
  name: string;
  description: string;
  projectCount: number;
}

export interface ProjectSummary {
  id: string;
  name: string;
  description: string;
  status: string;
  startedYear: number;
  repoUrl: string;
  domainId: string | null;
  domainName: string | null;
  technologyCount: number;
  topTechnologies: string[];
  teamSize: number;
}

export interface ProjectProfile {
  id: string;
  name: string;
  description: string;
  status: string;
  startedYear: number;
  repoUrl: string;
  domainId: string | null;
  domainName: string | null;
  domainDescription: string | null;
  technologyCount: number;
  teamSize: number;
}

export interface ProjectTechnology {
  id: string;
  name: string;
  category: string;
  importance: string;
  developerCount: number;
}

export interface ProjectContributor {
  id: string;
  name: string;
  title: string;
  avatarSeed: string;
  role: string;
  fromYear: number;
  toYear: number | null;
  contributions: string;
}

export interface ProjectDetail {
  profile: ProjectProfile;
  technologies: ProjectTechnology[];
  team: ProjectContributor[];
}

export interface RelatedProject {
  id: string;
  name: string;
  status: string;
  domainName: string | null;
  sharedTechnologies: string[];
  sharedCount: number;
  sharedPeople: number;
}
