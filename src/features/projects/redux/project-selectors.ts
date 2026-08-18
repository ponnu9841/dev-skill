import type {
  ProjectContributor,
  ProjectDomain,
  ProjectTechnology,
} from "@/features/projects/types/project-types";
import type { RootState } from "@/store";

const EMPTY_TECHNOLOGIES: ProjectTechnology[] = [];
const EMPTY_TEAM: ProjectContributor[] = [];
const EMPTY_DOMAINS: ProjectDomain[] = [];

export const selectProjects = (state: RootState) => state.projects.list.data;
export const selectProjectsStatus = (state: RootState) => state.projects.list.status;
export const selectProjectsError = (state: RootState) => state.projects.list.error;
export const selectProjectListQuery = (state: RootState) => state.projects.listQuery;
export const selectProjectListDomain = (state: RootState) =>
  state.projects.listDomainId;

export const selectProjectDomains = (state: RootState) =>
  state.projects.domains.data ?? EMPTY_DOMAINS;

export const selectProjectDetailStatus = (state: RootState) =>
  state.projects.detail.status;
export const selectProjectDetailError = (state: RootState) =>
  state.projects.detail.error;
export const selectProjectProfile = (state: RootState) =>
  state.projects.detail.data?.profile ?? null;
export const selectProjectTechnologies = (state: RootState) =>
  state.projects.detail.data?.technologies ?? EMPTY_TECHNOLOGIES;
export const selectProjectTeam = (state: RootState) =>
  state.projects.detail.data?.team ?? EMPTY_TEAM;

export const selectRelatedProjects = (state: RootState) => state.projects.related.data;
export const selectRelatedProjectsStatus = (state: RootState) =>
  state.projects.related.status;
export const selectRelatedProjectsError = (state: RootState) =>
  state.projects.related.error;
