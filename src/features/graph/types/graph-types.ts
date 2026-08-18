export interface GraphCounts {
  developers: number;
  technologies: number;
  projects: number;
  domains: number;
  skillEdges: number;
  collaborations: number;
  projectContributions: number;
}

export interface TopTechnology {
  id: string;
  name: string;
  category: string;
  developerCount: number;
  projectCount: number;
}

export interface GraphOverview {
  counts: GraphCounts;
  topTechnologies: TopTechnology[];
}

export type GraphNodeLabel = "Developer" | "Technology" | "Project" | "Domain";

export interface GraphNode {
  id: string;
  label: GraphNodeLabel;
  name: string;
  /** Secondary line: job title, category or status depending on the label. */
  detail: string | null;
}

export interface GraphLink {
  source: string;
  target: string;
  type: string;
}

export interface GraphNeighborhood {
  focusId: string;
  depth: number;
  nodes: GraphNode[];
  links: GraphLink[];
  /** True when the node cap was reached and the neighborhood is incomplete. */
  truncated: boolean;
}

export interface GraphSearchResult {
  id: string;
  name: string;
  label: GraphNodeLabel;
  degree: number;
}
