import { createAsyncThunk } from "@reduxjs/toolkit";

import type {
  RelatedTechnologies,
  TechnologyDetail,
  TechnologySummary,
} from "@/features/technologies/types/technology-types";
import type { AppError } from "@/lib/http/api-error";
import { requestJson, toClientError } from "@/lib/http/request-client";

interface FetchTechnologiesArgs {
  q?: string;
  category?: string | null;
}

export const fetchTechnologies = createAsyncThunk<
  TechnologySummary[],
  FetchTechnologiesArgs | void,
  { rejectValue: AppError }
>("technologies/fetchList", async (args, { rejectWithValue }) => {
  const params = new URLSearchParams();
  if (args?.q) params.set("q", args.q);
  if (args?.category) params.set("category", args.category);
  const query = params.toString();

  try {
    return await requestJson<TechnologySummary[]>(
      `/api/technologies${query ? `?${query}` : ""}`,
    );
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

export const fetchTechnologyDetail = createAsyncThunk<
  TechnologyDetail,
  string,
  { rejectValue: AppError }
>("technologies/fetchDetail", async (id, { rejectWithValue }) => {
  try {
    return await requestJson<TechnologyDetail>(`/api/technologies/${id}`);
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

export const fetchRelatedTechnologies = createAsyncThunk<
  RelatedTechnologies,
  string,
  { rejectValue: AppError }
>("technologies/fetchRelated", async (id, { rejectWithValue }) => {
  try {
    return await requestJson<RelatedTechnologies>(`/api/technologies/${id}/related`);
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});
