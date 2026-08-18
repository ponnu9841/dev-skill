import { createSelector } from "@reduxjs/toolkit";

import type {
  DeveloperProject,
  DeveloperSkill,
} from "@/features/developers/types/developer-types";
import type { RootState } from "@/store";

/**
 * Module-level frozen constants. Returning a fresh `[]` from an input selector
 * hands `createSelector` a new identity every call and defeats memoisation.
 */
const EMPTY_SKILLS: DeveloperSkill[] = [];
const EMPTY_PROJECTS: DeveloperProject[] = [];

export const selectDevelopers = (state: RootState) => state.developers.list.data;
export const selectDevelopersStatus = (state: RootState) =>
  state.developers.list.status;
export const selectDevelopersError = (state: RootState) =>
  state.developers.list.error;
export const selectDeveloperListQuery = (state: RootState) =>
  state.developers.listQuery;

export const selectDeveloperDetail = (state: RootState) =>
  state.developers.detail.data;
export const selectDeveloperDetailStatus = (state: RootState) =>
  state.developers.detail.status;
export const selectDeveloperDetailError = (state: RootState) =>
  state.developers.detail.error;

export const selectDeveloperProfile = (state: RootState) =>
  state.developers.detail.data?.profile ?? null;

export const selectDeveloperSkills = (state: RootState) =>
  state.developers.detail.data?.skills ?? EMPTY_SKILLS;

export const selectDeveloperProjects = (state: RootState) =>
  state.developers.detail.data?.projects ?? EMPTY_PROJECTS;

export const selectDeveloperCollaborators = (state: RootState) =>
  state.developers.detail.data?.collaborators ?? [];

export const selectSimilarDevelopers = (state: RootState) =>
  state.developers.similar.data;
export const selectSimilarStatus = (state: RootState) =>
  state.developers.similar.status;
export const selectSimilarError = (state: RootState) =>
  state.developers.similar.error;

export const selectRecommendedSkills = (state: RootState) =>
  state.developers.recommendedSkills.data;
export const selectRecommendedSkillsStatus = (state: RootState) =>
  state.developers.recommendedSkills.status;
export const selectRecommendedSkillsError = (state: RootState) =>
  state.developers.recommendedSkills.error;

/** Skills grouped by category, for the sectioned skill panel. */
export const selectSkillsByCategory = createSelector(
  [selectDeveloperSkills],
  (skills) => {
    const grouped = new Map<string, DeveloperSkill[]>();
    for (const skill of skills) {
      const existing = grouped.get(skill.category);
      if (existing) existing.push(skill);
      else grouped.set(skill.category, [skill]);
    }
    return [...grouped.entries()].map(([category, items]) => ({
      category,
      items,
    }));
  },
);
