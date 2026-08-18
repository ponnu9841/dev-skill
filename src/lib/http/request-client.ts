import {
  type AppError,
  type ApiErrorCode,
  UNKNOWN_ERROR,
} from "@/lib/http/api-error";

/** Carries the safe, already-user-facing AppError produced by an API route. */
export class ApiRequestError extends Error {
  constructor(readonly appError: AppError) {
    super(appError.message);
    this.name = "ApiRequestError";
  }
}

interface ApiEnvelope<T> {
  data?: T;
  error?: { code: ApiErrorCode; message: string };
}

/**
 * The single fetch used by every Redux thunk.
 *
 * Routes already return a safe `{ error: { code, message } }` envelope, so this
 * passes that through untouched rather than inventing its own wording. Only
 * transport-level failures (offline, DNS, abort) get a message coined here.
 */
export async function requestJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      ...init,
      headers: { Accept: "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiRequestError({
      code: "NETWORK_ERROR",
      message: "Could not reach the server. Check your connection and try again.",
    });
  }

  let envelope: ApiEnvelope<T> | null = null;
  try {
    envelope = (await response.json()) as ApiEnvelope<T>;
  } catch {
    // Fall through: a non-JSON body is handled by the checks below.
  }

  if (!response.ok) {
    throw new ApiRequestError(envelope?.error ?? UNKNOWN_ERROR);
  }

  if (!envelope || envelope.data === undefined) {
    throw new ApiRequestError(UNKNOWN_ERROR);
  }

  return envelope.data;
}

/** Narrows an unknown thrown value to an AppError for `rejectWithValue`. */
export function toClientError(error: unknown): AppError {
  return error instanceof ApiRequestError ? error.appError : UNKNOWN_ERROR;
}
