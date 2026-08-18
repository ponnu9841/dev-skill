import { createSelector } from "@reduxjs/toolkit";

import type {
  GraphLink,
  GraphNode,
  GraphSearchResult,
  TopTechnology,
} from "@/features/graph/types/graph-types";
import type { RootState } from "@/store";

export const selectGraphOverview = (state: RootState) => state.graph.overview.data;
export const selectGraphOverviewStatus = (state: RootState) =>
  state.graph.overview.status;
export const selectGraphOverviewError = (state: RootState) =>
  state.graph.overview.error;

/**
 * Stable empty reference. Returning a fresh `[]` from an input selector would
 * give `createSelector` a new identity on every call and defeat memoisation.
 */
const EMPTY_TECHNOLOGIES: TopTechnology[] = [];

export const selectTopTechnologies = (state: RootState) =>
  state.graph.overview.data?.topTechnologies ?? EMPTY_TECHNOLOGIES;

export const selectGraphIsEmpty = createSelector(
  [selectGraphOverview],
  (overview) => {
    if (!overview) return false;
    const { developers, technologies, projects } = overview.counts;
    return developers === 0 && technologies === 0 && projects === 0;
  },
);

const EMPTY_NODES: GraphNode[] = [];
const EMPTY_LINKS: GraphLink[] = [];
const EMPTY_SEARCH: GraphSearchResult[] = [];

export const selectNeighborhood = (state: RootState) =>
  state.graph.neighborhood.data;
export const selectNeighborhoodStatus = (state: RootState) =>
  state.graph.neighborhood.status;
export const selectNeighborhoodError = (state: RootState) =>
  state.graph.neighborhood.error;
export const selectGraphNodes = (state: RootState) =>
  state.graph.neighborhood.data?.nodes ?? EMPTY_NODES;
export const selectGraphLinks = (state: RootState) =>
  state.graph.neighborhood.data?.links ?? EMPTY_LINKS;

export const selectFocusId = (state: RootState) => state.graph.focusId;
export const selectDepth = (state: RootState) => state.graph.depth;
export const selectSelectedNodeId = (state: RootState) => state.graph.selectedNodeId;

export const selectGraphSearchResults = (state: RootState) =>
  state.graph.search.data ?? EMPTY_SEARCH;
export const selectGraphSearchStatus = (state: RootState) => state.graph.search.status;
export const selectGraphSearchError = (state: RootState) => state.graph.search.error;

/** The node currently shown in the inspector, resolved from the loaded set. */
export const selectSelectedNode = createSelector(
  [selectGraphNodes, selectSelectedNodeId],
  (nodes, selectedId) =>
    selectedId ? (nodes.find((node) => node.id === selectedId) ?? null) : null,
);

/** Counts per label, for the legend. */
export const selectNodeCountsByLabel = createSelector([selectGraphNodes], (nodes) => {
  const counts = new Map<string, number>();
  for (const node of nodes) {
    counts.set(node.label, (counts.get(node.label) ?? 0) + 1);
  }
  return counts;
});
