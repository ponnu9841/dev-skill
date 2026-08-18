import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import {
  fetchRelatedTechnologies,
  fetchTechnologies,
  fetchTechnologyDetail,
} from "@/features/technologies/redux/technology-thunks";
import type {
  RelatedTechnologies,
  TechnologyDetail,
  TechnologySummary,
} from "@/features/technologies/types/technology-types";
import { type AsyncBlock, UNKNOWN_ERROR } from "@/lib/http/api-error";

interface TechnologyState {
  list: AsyncBlock<TechnologySummary[]>;
  listQuery: string;
  /** null means "all categories". Shared between the chips and the fetch. */
  listCategory: string | null;

  detail: AsyncBlock<TechnologyDetail | null>;
  related: AsyncBlock<RelatedTechnologies>;
}

const idle = <T>(data: T): AsyncBlock<T> => ({ data, status: "idle", error: null });

const EMPTY_RELATED: RelatedTechnologies = { declared: [], coOccurring: [] };

const initialState: TechnologyState = {
  list: idle<TechnologySummary[]>([]),
  listQuery: "",
  listCategory: null,
  detail: idle<TechnologyDetail | null>(null),
  related: idle<RelatedTechnologies>(EMPTY_RELATED),
};

const technologySlice = createSlice({
  name: "technologies",
  initialState,
  reducers: {
    listQueryChanged(state, action: PayloadAction<string>) {
      state.listQuery = action.payload;
    },
    listCategoryChanged(state, action: PayloadAction<string | null>) {
      state.listCategory = action.payload;
    },
    detailCleared(state) {
      state.detail = idle<TechnologyDetail | null>(null);
      state.related = idle<RelatedTechnologies>(EMPTY_RELATED);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTechnologies.pending, (state) => {
        state.list.status = "loading";
        state.list.error = null;
      })
      .addCase(fetchTechnologies.fulfilled, (state, action) => {
        state.list.status = "succeeded";
        state.list.data = action.payload;
      })
      .addCase(fetchTechnologies.rejected, (state, action) => {
        state.list.status = "failed";
        state.list.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchTechnologyDetail.pending, (state) => {
        state.detail.status = "loading";
        state.detail.error = null;
      })
      .addCase(fetchTechnologyDetail.fulfilled, (state, action) => {
        state.detail.status = "succeeded";
        state.detail.data = action.payload;
      })
      .addCase(fetchTechnologyDetail.rejected, (state, action) => {
        state.detail.status = "failed";
        state.detail.data = null;
        state.detail.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchRelatedTechnologies.pending, (state) => {
        state.related.status = "loading";
        state.related.error = null;
      })
      .addCase(fetchRelatedTechnologies.fulfilled, (state, action) => {
        state.related.status = "succeeded";
        state.related.data = action.payload;
      })
      .addCase(fetchRelatedTechnologies.rejected, (state, action) => {
        state.related.status = "failed";
        state.related.error = action.payload ?? UNKNOWN_ERROR;
      });
  },
});

export const { listQueryChanged, listCategoryChanged, detailCleared } =
  technologySlice.actions;
export default technologySlice.reducer;
