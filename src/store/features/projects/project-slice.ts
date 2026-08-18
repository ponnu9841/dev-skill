import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import {
  fetchProjectDetail,
  fetchProjectDomains,
  fetchProjects,
  fetchRelatedProjects,
} from "@/store/features/projects/project-thunks";
import type {
  ProjectDetail,
  ProjectDomain,
  ProjectSummary,
  RelatedProject,
} from "@/features/projects/types/project-types";
import { type AsyncBlock, UNKNOWN_ERROR } from "@/lib/http/api-error";

interface ProjectState {
  list: AsyncBlock<ProjectSummary[]>;
  listQuery: string;
  listDomainId: string | null;
  domains: AsyncBlock<ProjectDomain[]>;

  detail: AsyncBlock<ProjectDetail | null>;
  related: AsyncBlock<RelatedProject[]>;
}

const idle = <T>(data: T): AsyncBlock<T> => ({ data, status: "idle", error: null });

const initialState: ProjectState = {
  list: idle<ProjectSummary[]>([]),
  listQuery: "",
  listDomainId: null,
  domains: idle<ProjectDomain[]>([]),
  detail: idle<ProjectDetail | null>(null),
  related: idle<RelatedProject[]>([]),
};

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    listQueryChanged(state, action: PayloadAction<string>) {
      state.listQuery = action.payload;
    },
    listDomainChanged(state, action: PayloadAction<string | null>) {
      state.listDomainId = action.payload;
    },
    detailCleared(state) {
      state.detail = idle<ProjectDetail | null>(null);
      state.related = idle<RelatedProject[]>([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.list.status = "loading";
        state.list.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.list.status = "succeeded";
        state.list.data = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.list.status = "failed";
        state.list.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchProjectDomains.pending, (state) => {
        state.domains.status = "loading";
        state.domains.error = null;
      })
      .addCase(fetchProjectDomains.fulfilled, (state, action) => {
        state.domains.status = "succeeded";
        state.domains.data = action.payload;
      })
      .addCase(fetchProjectDomains.rejected, (state, action) => {
        state.domains.status = "failed";
        state.domains.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchProjectDetail.pending, (state) => {
        state.detail.status = "loading";
        state.detail.error = null;
      })
      .addCase(fetchProjectDetail.fulfilled, (state, action) => {
        state.detail.status = "succeeded";
        state.detail.data = action.payload;
      })
      .addCase(fetchProjectDetail.rejected, (state, action) => {
        state.detail.status = "failed";
        state.detail.data = null;
        state.detail.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchRelatedProjects.pending, (state) => {
        state.related.status = "loading";
        state.related.error = null;
      })
      .addCase(fetchRelatedProjects.fulfilled, (state, action) => {
        state.related.status = "succeeded";
        state.related.data = action.payload;
      })
      .addCase(fetchRelatedProjects.rejected, (state, action) => {
        state.related.status = "failed";
        state.related.error = action.payload ?? UNKNOWN_ERROR;
      });
  },
});

export const { listQueryChanged, listDomainChanged, detailCleared } =
  projectSlice.actions;
export default projectSlice.reducer;
