import { createAsyncThunk } from "@reduxjs/toolkit";

import type {
  ProjectDetail,
  ProjectDomain,
  ProjectSummary,
  RelatedProject,
} from "@/features/projects/types/project-types";
import type { AppError } from "@/lib/http/api-error";
import { requestJson, toClientError } from "@/lib/http/request-client";

interface FetchProjectsArgs {
  q?: string;
  domainId?: string | null;
}

export const fetchProjects = createAsyncThunk<
  ProjectSummary[],
  FetchProjectsArgs | void,
  { rejectValue: AppError }
>("projects/fetchList", async (args, { rejectWithValue }) => {
  const params = new URLSearchParams();
  if (args?.q) params.set("q", args.q);
  if (args?.domainId) params.set("domain", args.domainId);
  const query = params.toString();

  try {
    return await requestJson<ProjectSummary[]>(
      `/api/projects${query ? `?${query}` : ""}`,
    );
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

/**
 * Domains are fetched once for the filter chips. Deriving them from the loaded
 * project list instead would make the chips vanish as soon as a filter narrowed
 * the results to a single domain.
 */
export const fetchProjectDomains = createAsyncThunk<
  ProjectDomain[],
  void,
  { rejectValue: AppError }
>("projects/fetchDomains", async (_, { rejectWithValue }) => {
  try {
    return await requestJson<ProjectDomain[]>("/api/projects/domains");
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

export const fetchProjectDetail = createAsyncThunk<
  ProjectDetail,
  string,
  { rejectValue: AppError }
>("projects/fetchDetail", async (id, { rejectWithValue }) => {
  try {
    return await requestJson<ProjectDetail>(`/api/projects/${id}`);
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});

export const fetchRelatedProjects = createAsyncThunk<
  RelatedProject[],
  string,
  { rejectValue: AppError }
>("projects/fetchRelated", async (id, { rejectWithValue }) => {
  try {
    return await requestJson<RelatedProject[]>(`/api/projects/${id}/related`);
  } catch (error) {
    return rejectWithValue(toClientError(error));
  }
});
