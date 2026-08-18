import "server-only";
import neo4j, { type Driver } from "neo4j-driver";

import { getServerEnv } from "@/lib/env/server-env";

/**
 * A single Driver per process. Cached on `globalThis` so Turbopack's dev-time
 * hot reload does not leak a new connection pool on every edit.
 */
declare global {
  var __cognoDriver: Driver | undefined;
}

export function getDriver(): Driver {
  if (globalThis.__cognoDriver) return globalThis.__cognoDriver;

  const env = getServerEnv();

  // NOTE: the URI scheme (`bolt+s://`) already declares encryption, so passing
  // `encrypted`/`trust` here would make the driver throw. Leave TLS to the scheme.
  globalThis.__cognoDriver = neo4j.driver(
    env.uri,
    neo4j.auth.basic(env.username, env.password),
    {
      // Return plain JS numbers instead of {low, high} Integer objects, so that
      // count()/aggregate results serialize correctly through Response.json().
      disableLosslessIntegers: true,
      maxConnectionPoolSize: 20,
      connectionAcquisitionTimeout: 10_000,
    },
  );

  return globalThis.__cognoDriver;
}

/** Verifies credentials and reachability. Throws on failure. */
export async function verifyConnection(): Promise<void> {
  const env = getServerEnv();
  await getDriver().verifyConnectivity(
    env.database ? { database: env.database } : undefined,
  );
}
