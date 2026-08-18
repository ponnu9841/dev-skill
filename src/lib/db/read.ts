import "server-only";
import neo4j from "neo4j-driver";

import { getServerEnv } from "@/lib/env/server-env";
import { getDriver } from "@/lib/db/neo4j";

/**
 * Runs a read-only, parameterized Cypher query and maps each record to a DTO.
 *
 * Sessions are created per query and always closed. Every caller passes user
 * input through `params` — never by interpolating into the query string.
 */
export async function runRead<T>(
  cypher: string,
  params: Record<string, unknown>,
  map: (row: Record<string, unknown>) => T,
): Promise<T[]> {
  const env = getServerEnv();
  const session = getDriver().session({
    defaultAccessMode: neo4j.session.READ,
    ...(env.database ? { database: env.database } : {}),
  });

  try {
    const result = await session.executeRead((tx) => tx.run(cypher, params));
    return result.records.map((record) => map(record.toObject()));
  } finally {
    await session.close();
  }
}

/** Convenience for queries that return at most one row. */
export async function runReadOne<T>(
  cypher: string,
  params: Record<string, unknown>,
  map: (row: Record<string, unknown>) => T,
): Promise<T | null> {
  const rows = await runRead(cypher, params, map);
  return rows[0] ?? null;
}
