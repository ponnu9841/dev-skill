export type ApiErrorCode =
  | "BAD_REQUEST"
  | "NOT_FOUND"
  | "DB_UNAVAILABLE"
  | "QUERY_FAILED"
  /** The traversal exceeded CognoDB's query deadline — usually too much depth. */
  | "QUERY_TIMEOUT"
  /** Client-side only: the request never reached a route (offline, DNS, abort). */
  | "NETWORK_ERROR";

export interface AppError {
  code: ApiErrorCode;
  message: string;
}

export type AsyncStatus = "idle" | "loading" | "succeeded" | "failed";

export interface AsyncBlock<T> {
  data: T;
  status: AsyncStatus;
  error: AppError | null;
}

export const UNKNOWN_ERROR: AppError = {
  code: "QUERY_FAILED",
  message: "Something went wrong. Please try again.",
};

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  DB_UNAVAILABLE: 503,
  QUERY_FAILED: 500,
  QUERY_TIMEOUT: 504,
  // Never sent by a route; present so the map stays exhaustive over the union.
  NETWORK_ERROR: 503,
};

export function statusForCode(code: ApiErrorCode): number {
  return STATUS_BY_CODE[code];
}

/**
 * Neo4j error codes / classes that mean "the database could not be reached or
 * authenticated against" as opposed to "the query itself was bad".
 */
const UNAVAILABLE_NAMES = new Set([
  "ServiceUnavailable",
  "SessionExpired",
  "Neo4jError",
]);

function isUnavailable(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const code = (error as { code?: string }).code ?? "";
  if (
    code.includes("Security.AuthenticationRateLimit") ||
    code.includes("Security.Unauthorized") ||
    code.includes("ServiceUnavailable") ||
    code.includes("Routing")
  ) {
    return true;
  }

  // Missing/blank credentials never reach the socket; treat as unavailable too.
  if (error.message.includes("Missing required CognoDB environment variable")) {
    return true;
  }

  return UNAVAILABLE_NAMES.has(error.name) && !code.startsWith("Neo.ClientError");
}

function isTimeout(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const code = (error as { code?: string }).code ?? "";
  return (
    code.includes("OutOfTimeError") ||
    code.includes("TransactionTimedOut") ||
    /context deadline exceeded/i.test(error.message)
  );
}

/**
 * Converts any thrown value into a safe, user-facing AppError. The original
 * error is logged server-side; its text never reaches the client.
 */
export function toAppError(error: unknown): AppError {
  console.error("[api]", error);

  // Checked before DB_UNAVAILABLE: a deadline is a transient Neo4jError too,
  // but the useful advice is "ask for less", not "try again later".
  if (isTimeout(error)) {
    return {
      code: "QUERY_TIMEOUT",
      message:
        "That traversal took too long to complete. Try a smaller depth or a less connected starting point.",
    };
  }

  if (isUnavailable(error)) {
    return {
      code: "DB_UNAVAILABLE",
      message:
        "The graph database is currently unreachable. Please try again in a moment.",
    };
  }

  return UNKNOWN_ERROR;
}
