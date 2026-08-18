/**
 * Phase 1 capability smoke test.
 *
 * Verifies against the real CognoDB instance that everything the application
 * architecture depends on actually works. Run with: yarn smoke
 */
import "dotenv/config";
import neo4j, { type Driver } from "neo4j-driver";

const results: { name: string; ok: boolean; detail: string }[] = [];

async function check(name: string, fn: () => Promise<string>) {
  try {
    results.push({ name, ok: true, detail: await fn() });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    results.push({ name, ok: false, detail: message.split("\n")[0] });
  }
}

async function main() {
  const { COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD, COGNODB_DATABASE } =
    process.env;

  if (!COGNODB_URI || !COGNODB_USERNAME || !COGNODB_PASSWORD) {
    console.error("Missing COGNODB_* variables in .env");
    process.exit(1);
  }

  const driver: Driver = neo4j.driver(
    COGNODB_URI,
    neo4j.auth.basic(COGNODB_USERNAME, COGNODB_PASSWORD),
    { disableLosslessIntegers: true },
  );

  const sessionConfig = COGNODB_DATABASE ? { database: COGNODB_DATABASE } : {};
  const run = async (cypher: string, params: Record<string, unknown> = {}) => {
    const session = driver.session(sessionConfig);
    try {
      return await session.run(cypher, params);
    } finally {
      await session.close();
    }
  };

  await check("connectivity + auth", async () => {
    await driver.verifyConnectivity(sessionConfig);
    return "reachable";
  });

  await check("server version", async () => {
    const info = await driver.getServerInfo(sessionConfig);
    return `${info.agent ?? "unknown"} @ ${info.protocolVersion ?? "?"}`;
  });

  await check("parameterized query", async () => {
    const r = await run("RETURN $value AS echoed", { value: "hello" });
    const echoed = r.records[0].get("echoed");
    if (echoed !== "hello") throw new Error(`got ${String(echoed)}`);
    return "params bind correctly";
  });

  await check("integers are plain numbers", async () => {
    const r = await run("UNWIND [1,2,3] AS n RETURN count(n) AS c");
    const c = r.records[0].get("c");
    if (typeof c !== "number") throw new Error(`count() returned ${typeof c}`);
    return "disableLosslessIntegers works";
  });

  await check("uniqueness constraint", async () => {
    await run(
      "CREATE CONSTRAINT smoke_probe_id IF NOT EXISTS FOR (n:__SmokeProbe) REQUIRE n.id IS UNIQUE",
    );
    return "CREATE CONSTRAINT IF NOT EXISTS supported";
  });

  await check("MERGE write + read back", async () => {
    await run(
      "MERGE (n:__SmokeProbe {id: $id}) SET n.name = $name RETURN n",
      { id: "probe-1", name: "Probe One" },
    );
    const r = await run(
      "MATCH (n:__SmokeProbe {id: $id}) RETURN n.name AS name",
      { id: "probe-1" },
    );
    return `read back "${r.records[0]?.get("name")}"`;
  });

  await check("variable-length path traversal", async () => {
    await run(`
      MERGE (a:__SmokeProbe {id: 'a'})
      MERGE (b:__SmokeProbe {id: 'b'})
      MERGE (c:__SmokeProbe {id: 'c'})
      MERGE (a)-[:__LINKS]->(b)
      MERGE (b)-[:__LINKS]->(c)
    `);
    const r = await run(`
      MATCH (a:__SmokeProbe {id: 'a'})-[:__LINKS*1..3]-(other:__SmokeProbe)
      WHERE other.id <> 'a'
      RETURN count(DISTINCT other) AS reached
    `);
    const reached = r.records[0].get("reached");
    if (Number(reached) < 2) throw new Error(`only reached ${reached} nodes`);
    return `[*1..3] reached ${reached} nodes`;
  });

  await check("aggregation: collect / avg / toFloat", async () => {
    const r = await run(`
      UNWIND [1, 2, 3, 4] AS n
      RETURN collect(n) AS items, avg(n) AS mean, toFloat(sum(n)) / 4 AS ratio
    `);
    const rec = r.records[0];
    return `avg=${rec.get("mean")} ratio=${rec.get("ratio")}`;
  });

  await check("OPTIONAL MATCH + WITH chaining", async () => {
    const r = await run(`
      MATCH (a:__SmokeProbe {id: 'a'})
      OPTIONAL MATCH (a)-[:__LINKS]->(b)
      WITH a, collect(b.id) AS linked
      RETURN a.id AS id, linked, size(linked) AS n
    `);
    return `size() ok, n=${r.records[0].get("n")}`;
  });

  await check("case-insensitive CONTAINS search", async () => {
    const r = await run(
      `MATCH (n:__SmokeProbe) WHERE toLower(n.name) CONTAINS toLower($q)
       RETURN count(n) AS hits`,
      { q: "probe" },
    );
    return `matched ${r.records[0].get("hits")}`;
  });

  await check("cleanup", async () => {
    await run("MATCH (n:__SmokeProbe) DETACH DELETE n");
    await run("DROP CONSTRAINT smoke_probe_id IF EXISTS");
    return "probe data removed";
  });

  await driver.close();

  console.log("\nCognoDB capability smoke test\n");
  for (const r of results) {
    console.log(`  ${r.ok ? "PASS" : "FAIL"}  ${r.name.padEnd(34)} ${r.detail}`);
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
