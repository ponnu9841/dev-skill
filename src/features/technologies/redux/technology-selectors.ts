import type {
  CoOccurringTechnology,
  DeclaredRelation,
  TechnologyAdopter,
  TechnologyProject,
} from "@/features/technologies/types/technology-types";
import type { RootState } from "@/store";

const EMPTY_ADOPTERS: TechnologyAdopter[] = [];
const EMPTY_PROJECTS: TechnologyProject[] = [];
const EMPTY_DECLARED: DeclaredRelation[] = [];
const EMPTY_CO_OCCURRING: CoOccurringTechnology[] = [];

export const selectTechnologies = (state: RootState) =>
  state.technologies.list.data;
export const selectTechnologiesStatus = (state: RootState) =>
  state.technologies.list.status;
export const selectTechnologiesError = (state: RootState) =>
  state.technologies.list.error;
export const selectTechnologyListQuery = (state: RootState) =>
  state.technologies.listQuery;
export const selectTechnologyListCategory = (state: RootState) =>
  state.technologies.listCategory;

export const selectTechnologyDetailStatus = (state: RootState) =>
  state.technologies.detail.status;
export const selectTechnologyDetailError = (state: RootState) =>
  state.technologies.detail.error;
export const selectTechnologyProfile = (state: RootState) =>
  state.technologies.detail.data?.profile ?? null;
export const selectTechnologyAdopters = (state: RootState) =>
  state.technologies.detail.data?.adopters ?? EMPTY_ADOPTERS;
export const selectTechnologyProjects = (state: RootState) =>
  state.technologies.detail.data?.projects ?? EMPTY_PROJECTS;

export const selectRelatedStatus = (state: RootState) =>
  state.technologies.related.status;
export const selectRelatedError = (state: RootState) =>
  state.technologies.related.error;
export const selectDeclaredRelations = (state: RootState) =>
  state.technologies.related.data?.declared ?? EMPTY_DECLARED;
export const selectCoOccurringTechnologies = (state: RootState) =>
  state.technologies.related.data?.coOccurring ?? EMPTY_CO_OCCURRING;
