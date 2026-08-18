import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import {
  fetchDeveloperDetail,
  fetchDevelopers,
  fetchRecommendedSkills,
  fetchSimilarDevelopers,
} from "@/store/features/developers/developer-thunks";
import type {
  DeveloperDetail,
  DeveloperMatch,
  DeveloperSummary,
  SkillRecommendation,
} from "@/features/developers/types/developer-types";
import { type AsyncBlock, UNKNOWN_ERROR } from "@/lib/http/api-error";

interface DeveloperState {
  list: AsyncBlock<DeveloperSummary[]>;
  /**
   * The committed search term. In Redux rather than local state because the
   * fetch, the results heading and the empty-state copy all read it; the raw
   * keystroke value stays inside SearchInput.
   */
  listQuery: string;

  detail: AsyncBlock<DeveloperDetail | null> & { id: string | null };
  similar: AsyncBlock<DeveloperMatch[]>;
  recommendedSkills: AsyncBlock<SkillRecommendation[]>;
}

const idle = <T>(data: T): AsyncBlock<T> => ({
  data,
  status: "idle",
  error: null,
});

const initialState: DeveloperState = {
  list: idle<DeveloperSummary[]>([]),
  listQuery: "",
  detail: { ...idle<DeveloperDetail | null>(null), id: null },
  similar: idle<DeveloperMatch[]>([]),
  recommendedSkills: idle<SkillRecommendation[]>([]),
};

const developerSlice = createSlice({
  name: "developers",
  initialState,
  reducers: {
    listQueryChanged(state, action: PayloadAction<string>) {
      state.listQuery = action.payload;
    },
    /** Called on detail unmount so the next profile never flashes stale data. */
    detailCleared(state) {
      state.detail = { ...idle<DeveloperDetail | null>(null), id: null };
      state.similar = idle<DeveloperMatch[]>([]);
      state.recommendedSkills = idle<SkillRecommendation[]>([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDevelopers.pending, (state) => {
        state.list.status = "loading";
        state.list.error = null;
      })
      .addCase(fetchDevelopers.fulfilled, (state, action) => {
        state.list.status = "succeeded";
        state.list.data = action.payload;
      })
      .addCase(fetchDevelopers.rejected, (state, action) => {
        state.list.status = "failed";
        state.list.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchDeveloperDetail.pending, (state, action) => {
        state.detail.status = "loading";
        state.detail.id = action.meta.arg;
        state.detail.error = null;
      })
      .addCase(fetchDeveloperDetail.fulfilled, (state, action) => {
        state.detail.status = "succeeded";
        state.detail.data = action.payload;
        state.detail.id = action.payload.profile.id;
      })
      .addCase(fetchDeveloperDetail.rejected, (state, action) => {
        state.detail.status = "failed";
        state.detail.data = null;
        state.detail.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchSimilarDevelopers.pending, (state) => {
        state.similar.status = "loading";
        state.similar.error = null;
      })
      .addCase(fetchSimilarDevelopers.fulfilled, (state, action) => {
        state.similar.status = "succeeded";
        state.similar.data = action.payload;
      })
      .addCase(fetchSimilarDevelopers.rejected, (state, action) => {
        state.similar.status = "failed";
        state.similar.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchRecommendedSkills.pending, (state) => {
        state.recommendedSkills.status = "loading";
        state.recommendedSkills.error = null;
      })
      .addCase(fetchRecommendedSkills.fulfilled, (state, action) => {
        state.recommendedSkills.status = "succeeded";
        state.recommendedSkills.data = action.payload;
      })
      .addCase(fetchRecommendedSkills.rejected, (state, action) => {
        state.recommendedSkills.status = "failed";
        state.recommendedSkills.error = action.payload ?? UNKNOWN_ERROR;
      });
  },
});

export const { listQueryChanged, detailCleared } = developerSlice.actions;
export default developerSlice.reducer;
