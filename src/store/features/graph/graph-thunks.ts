import { createAsyncThunk } from "@reduxjs/toolkit";

import type {
  GraphNeighborhood,
  GraphOverview,
  GraphSearchResult,
} from "@/features/graph/types/graph-types";
import type { AppError } from "@/lib/http/api-error";
import { requestJson, toClientError } from "@/lib/http/request-client";

export const fetchGraphOverview = createAsyncThunk<
  GraphOverview,
  void,
  { rejectValue: AppError }
>("graph/fetchOverview", async (_, { rejectWithValue }) => {
  try {
    return await requestJson<GraphOverview>("/api/graph/overview");
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

export const fetchNeighborhood = createAsyncThunk<
  GraphNeighborhood,
  { nodeId: string; depth: number },
  { rejectValue: AppError }
>("graph/fetchNeighborhood", async ({ nodeId, depth }, { rejectWithValue }) => {
  const params = new URLSearchParams({ nodeId, depth: String(depth) });
  try {
    return await requestJson<GraphNeighborhood>(
      `/api/graph/neighborhood?${params.toString()}`,
    );
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

export const searchGraphNodes = createAsyncThunk<
  GraphSearchResult[],
  string,
  { rejectValue: AppError }
>("graph/search", async (q, { rejectWithValue }) => {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  const query = params.toString();

  try {
    return await requestJson<GraphSearchResult[]>(
      `/api/graph/search${query ? `?${query}` : ""}`,
    );
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});
