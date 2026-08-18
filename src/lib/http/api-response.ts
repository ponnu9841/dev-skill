import {
  type ApiErrorCode,
  statusForCode,
  toAppError,
} from "@/lib/http/api-error";

/** Success envelope: every route returns `{ data: T }`. */
export function ok<T>(data: T, init?: ResponseInit): Response {
  return Response.json({ data }, init);
}

/** Failure envelope: every route returns `{ error: { code, message } }`. */
export function fail(
  code: ApiErrorCode,
  message: string,
  status = statusForCode(code),
): Response {
  return Response.json({ error: { code, message } }, { status });
}

/** Terminal catch for route handlers. Logs internally, responds safely. */
export function handleRouteError(error: unknown): Response {
  const appError = toAppError(error);
  return fail(appError.code, appError.message);
}
