import { createAsyncThunk } from "@reduxjs/toolkit";

import type {
  DeveloperDetail,
  DeveloperMatch,
  DeveloperSummary,
  SkillRecommendation,
} from "@/features/developers/types/developer-types";
import type { AppError } from "@/lib/http/api-error";
import { requestJson, toClientError } from "@/lib/http/request-client";

interface FetchDevelopersArgs {
  q?: string;
  skillId?: string | null;
}

export const fetchDevelopers = createAsyncThunk<
  DeveloperSummary[],
  FetchDevelopersArgs | void,
  { rejectValue: AppError }
>("developers/fetchList", async (args, { rejectWithValue }) => {
  const params = new URLSearchParams();
  if (args?.q) params.set("q", args.q);
  if (args?.skillId) params.set("skill", args.skillId);

  const query = params.toString();

  try {
    return await requestJson<DeveloperSummary[]>(
      `/api/developers${query ? `?${query}` : ""}`,
    );
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

/**
 * No `condition` dedupe here on purpose. The detail view clears this slice on
 * unmount (so switching profiles never flashes the previous developer's data),
 * which resets id and status before any refetch — a cache guard would therefore
 * never short-circuit. Preventing the stale flash is worth more than the saved
 * request; if caching becomes worthwhile, the cleanup is what has to change.
 */
export const fetchDeveloperDetail = createAsyncThunk<
  DeveloperDetail,
  string,
  { rejectValue: AppError }
>("developers/fetchDetail", async (id, { rejectWithValue }) => {
  try {
    return await requestJson<DeveloperDetail>(`/api/developers/${id}`);
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

export const fetchSimilarDevelopers = createAsyncThunk<
  DeveloperMatch[],
  string,
  { rejectValue: AppError }
>("developers/fetchSimilar", async (id, { rejectWithValue }) => {
  try {
    return await requestJson<DeveloperMatch[]>(`/api/developers/${id}/similar`);
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

export const fetchRecommendedSkills = createAsyncThunk<
  SkillRecommendation[],
  string,
  { rejectValue: AppError }
>("developers/fetchRecommendedSkills", async (id, { rejectWithValue }) => {
  try {
    return await requestJson<SkillRecommendation[]>(
      `/api/developers/${id}/recommended-skills`,
    );
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});
