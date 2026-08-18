import "server-only";

/**
 * Server-only CognoDB credentials.
 *
 * Resolved lazily (not at module load) so that a missing variable surfaces as a
 * handled request-time error rather than a hard build failure. None of these are
 * prefixed with `NEXT_PUBLIC_`, so Next.js cannot inline them into a client bundle.
 */
export interface ServerEnv {
  uri: string;
  username: string;
  password: string;
  database?: string;
}

const REQUIRED = ["COGNODB_URI", "COGNODB_USERNAME", "COGNODB_PASSWORD"] as const;

let cached: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;

  const missing = REQUIRED.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    throw new Error(
      `Missing required CognoDB environment variable(s): ${missing.join(", ")}. ` +
        `Copy .env.example to .env and fill in the values.`,
    );
  }

  cached = {
    uri: process.env.COGNODB_URI!.trim(),
    username: process.env.COGNODB_USERNAME!.trim(),
    password: process.env.COGNODB_PASSWORD!,
    database: process.env.COGNODB_DATABASE?.trim() || undefined,
  };

  return cached;
}
