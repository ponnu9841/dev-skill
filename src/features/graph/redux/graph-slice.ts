import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import {
  fetchGraphOverview,
  fetchNeighborhood,
  searchGraphNodes,
} from "@/features/graph/redux/graph-thunks";
import type {
  GraphNeighborhood,
  GraphOverview,
  GraphSearchResult,
} from "@/features/graph/types/graph-types";
import { type AsyncBlock, UNKNOWN_ERROR } from "@/lib/http/api-error";

interface GraphState {
  overview: AsyncBlock<GraphOverview | null>;

  neighborhood: AsyncBlock<GraphNeighborhood | null>;
  /** The node the traversal is anchored on. Drives the fetch and the header. */
  focusId: string | null;
  /** 1–3. Shared between the depth control and the fetch. */
  depth: number;
  /** The node shown in the inspector. Shared between canvas and inspector. */
  selectedNodeId: string | null;

  search: AsyncBlock<GraphSearchResult[]>;
}

const idle = <T>(data: T): AsyncBlock<T> => ({ data, status: "idle", error: null });

const initialState: GraphState = {
  overview: idle<GraphOverview | null>(null),
  neighborhood: idle<GraphNeighborhood | null>(null),
  focusId: null,
  depth: 1,
  selectedNodeId: null,
  search: idle<GraphSearchResult[]>([]),
};

const graphSlice = createSlice({
  name: "graph",
  initialState,
  reducers: {
    focusChanged(state, action: PayloadAction<string>) {
      state.focusId = action.payload;
      // The previous selection belongs to a neighborhood we are leaving.
      state.selectedNodeId = null;
    },
    depthChanged(state, action: PayloadAction<number>) {
      state.depth = action.payload;
    },
    nodeSelected(state, action: PayloadAction<string | null>) {
      state.selectedNodeId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGraphOverview.pending, (state) => {
        state.overview.status = "loading";
        state.overview.error = null;
      })
      .addCase(fetchGraphOverview.fulfilled, (state, action) => {
        state.overview.status = "succeeded";
        state.overview.data = action.payload;
      })
      .addCase(fetchGraphOverview.rejected, (state, action) => {
        state.overview.status = "failed";
        state.overview.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(fetchNeighborhood.pending, (state) => {
        state.neighborhood.status = "loading";
        state.neighborhood.error = null;
      })
      .addCase(fetchNeighborhood.fulfilled, (state, action) => {
        state.neighborhood.status = "succeeded";
        state.neighborhood.data = action.payload;
      })
      .addCase(fetchNeighborhood.rejected, (state, action) => {
        state.neighborhood.status = "failed";
        state.neighborhood.data = null;
        state.neighborhood.error = action.payload ?? UNKNOWN_ERROR;
      })

      .addCase(searchGraphNodes.pending, (state) => {
        state.search.status = "loading";
        state.search.error = null;
      })
      .addCase(searchGraphNodes.fulfilled, (state, action) => {
        state.search.status = "succeeded";
        state.search.data = action.payload;
      })
      .addCase(searchGraphNodes.rejected, (state, action) => {
        state.search.status = "failed";
        state.search.error = action.payload ?? UNKNOWN_ERROR;
      });
  },
});

export const { focusChanged, depthChanged, nodeSelected } = graphSlice.actions;
export default graphSlice.reducer;
