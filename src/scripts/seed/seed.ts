/**
 * Seeds the Developer Skill Graph into CognoDB.
 *
 * Every write is an idempotent MERGE driven by UNWIND over a single parameter,
 * so running this repeatedly converges on the same graph rather than duplicating it.
 *
 *   yarn seed            # merge the dataset in place
 *   yarn seed --reset    # delete every node first, then seed
 */
import "dotenv/config";
import neo4j, { type Driver, type QueryResult } from "neo4j-driver";

import { constraints } from "@/scripts/seed/constraints";
import { developers } from "@/scripts/seed/data/developers";
import { domains } from "@/scripts/seed/data/domains";
import { projects } from "@/scripts/seed/data/projects";
import { technologies } from "@/scripts/seed/data/technologies";
import { technologyRelations } from "@/scripts/seed/data/technology-relations";
import { validateSeedData } from "@/scripts/seed/validate";

const MERGE_DOMAINS = `
  UNWIND $rows AS row
  MERGE (d:Domain {id: row.id})
  SET d.name = row.name, d.description = row.description
`;

const MERGE_TECHNOLOGIES = `
  UNWIND $rows AS row
  MERGE (t:Technology {id: row.id})
  SET t.name = row.name, t.category = row.category, t.description = row.description
`;

const MERGE_PROJECTS = `
  UNWIND $rows AS row
  MERGE (p:Project {id: row.id})
  SET p.name = row.name,
      p.description = row.description,
      p.status = row.status,
      p.startedYear = row.startedYear,
      p.repoUrl = row.repoUrl
`;

const MERGE_DEVELOPERS = `
  UNWIND $rows AS row
  MERGE (d:Developer {id: row.id})
  SET d.name = row.name,
      d.title = row.title,
      d.location = row.location,
      d.yearsExperience = row.yearsExperience,
      d.bio = row.bio,
      d.avatarSeed = row.avatarSeed
`;

const MERGE_BELONGS_TO = `
  UNWIND $rows AS row
  MATCH (p:Project {id: row.projectId})
  MATCH (d:Domain {id: row.domainId})
  MERGE (p)-[:BELONGS_TO]->(d)
`;

const MERGE_PROJECT_USES = `
  UNWIND $rows AS row
  MATCH (p:Project {id: row.projectId})
  MATCH (t:Technology {id: row.technologyId})
  MERGE (p)-[u:USES]->(t)
  SET u.importance = row.importance
`;

const MERGE_RELATED_TO = `
  UNWIND $rows AS row
  MATCH (a:Technology {id: row.from})
  MATCH (b:Technology {id: row.to})
  MERGE (a)-[r:RELATED_TO]->(b)
  SET r.kind = row.kind, r.strength = row.strength
`;

const MERGE_KNOWS = `
  UNWIND $rows AS row
  MATCH (d:Developer {id: row.developerId})
  MATCH (t:Technology {id: row.technologyId})
  MERGE (d)-[k:KNOWS]->(t)
  SET k.proficiency = row.proficiency, k.yearsUsed = row.yearsUsed
`;

const MERGE_WORKED_ON = `
  UNWIND $rows AS row
  MATCH (d:Developer {id: row.developerId})
  MATCH (p:Project {id: row.projectId})
  MERGE (d)-[w:WORKED_ON]->(p)
  SET w.role = row.role,
      w.fromYear = row.fromYear,
      w.toYear = row.toYear,
      w.contributions = row.contributions
`;

/**
 * MERGE adds and updates but never removes. Without these prunes the seed would
 * only converge for additions: deleting a skill from the dataset would leave the
 * old KNOWS edge in the graph forever, and every later run would still "pass" an
 * idempotency check while quietly serving stale data.
 *
 * Each prune deletes exactly what the dataset no longer claims, keyed on the same
 * ids the MERGE uses.
 */
const PRUNE_NODES = (label: string) =>
  `MATCH (n:${label}) WHERE NOT n.id IN $ids DETACH DELETE n`;

const PRUNE_KNOWS = `
  MATCH (d:Developer)-[k:KNOWS]->(t:Technology)
  WHERE NOT d.id + '|' + t.id IN $pairs
  DELETE k
`;

const PRUNE_WORKED_ON = `
  MATCH (d:Developer)-[w:WORKED_ON]->(p:Project)
  WHERE NOT d.id + '|' + p.id IN $pairs
  DELETE w
`;

const PRUNE_USES = `
  MATCH (p:Project)-[u:USES]->(t:Technology)
  WHERE NOT p.id + '|' + t.id IN $pairs
  DELETE u
`;

const PRUNE_BELONGS_TO = `
  MATCH (p:Project)-[b:BELONGS_TO]->(d:Domain)
  WHERE NOT p.id + '|' + d.id IN $pairs
  DELETE b
`;

const PRUNE_RELATED_TO = `
  MATCH (a:Technology)-[r:RELATED_TO]->(b:Technology)
  WHERE NOT a.id + '|' + b.id IN $pairs
  DELETE r
`;

/**
 * COLLABORATED_WITH is derived, not authored: two developers collaborated if they
 * worked on the same project. Written in one direction (a.id < b.id) so there is
 * exactly one edge per pair; every query matches it undirected.
 *
 * Cleared first so that removing a WORKED_ON edge from the dataset cannot leave a
 * stale collaboration behind on re-seed.
 */
const CLEAR_COLLABORATIONS = `
  MATCH ()-[c:COLLABORATED_WITH]->()
  DELETE c
`;

const DERIVE_COLLABORATIONS = `
  MATCH (a:Developer)-[:WORKED_ON]->(p:Project)<-[:WORKED_ON]-(b:Developer)
  WHERE a.id < b.id
  WITH a, b, collect(DISTINCT p.name) AS sharedProjects, count(DISTINCT p) AS projectCount
  MERGE (a)-[c:COLLABORATED_WITH]->(b)
  SET c.projectCount = projectCount, c.sharedProjects = sharedProjects
`;

const RESET = `MATCH (n) DETACH DELETE n`;

const COUNTS = `
  MATCH (d:Developer) WITH count(d) AS developers
  MATCH (t:Technology) WITH developers, count(t) AS technologies
  MATCH (p:Project) WITH developers, technologies, count(p) AS projects
  MATCH (dom:Domain) WITH developers, technologies, projects, count(dom) AS domains
  MATCH ()-[k:KNOWS]->() WITH developers, technologies, projects, domains, count(k) AS knows
  MATCH ()-[w:WORKED_ON]->() WITH developers, technologies, projects, domains, knows, count(w) AS workedOn
  MATCH ()-[c:COLLABORATED_WITH]->() WITH developers, technologies, projects, domains, knows, workedOn, count(c) AS collaboratedWith
  MATCH ()-[u:USES]->() WITH developers, technologies, projects, domains, knows, workedOn, collaboratedWith, count(u) AS uses
  MATCH ()-[b:BELONGS_TO]->() WITH developers, technologies, projects, domains, knows, workedOn, collaboratedWith, uses, count(b) AS belongsTo
  MATCH ()-[r:RELATED_TO]->()
  RETURN developers, technologies, projects, domains,
         knows, workedOn, collaboratedWith, uses, belongsTo, count(r) AS relatedTo
`;

function buildRows() {
  return {
    belongsTo: projects.map((p) => ({ projectId: p.id, domainId: p.domain })),
    projectUses: projects.flatMap((p) =>
      p.technologies.map((t) => ({
        projectId: p.id,
        technologyId: t.id,
        importance: t.importance,
      })),
    ),
    knows: developers.flatMap((d) =>
      d.skills.map((s) => ({
        developerId: d.id,
        technologyId: s.id,
        proficiency: s.proficiency,
        yearsUsed: s.yearsUsed,
      })),
    ),
    workedOn: developers.flatMap((d) =>
      d.projects.map((p) => ({
        developerId: d.id,
        projectId: p.id,
        role: p.role,
        fromYear: p.fromYear,
        toYear: p.toYear,
        contributions: p.contributions,
      })),
    ),
  };
}

async function main() {
  const reset = process.argv.includes("--reset");

  const { COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD, COGNODB_DATABASE } =
    process.env;

  if (!COGNODB_URI || !COGNODB_USERNAME || !COGNODB_PASSWORD) {
    console.error(
      "Missing COGNODB_URI / COGNODB_USERNAME / COGNODB_PASSWORD. Copy .env.example to .env first.",
    );
    process.exit(1);
  }

  const errors = validateSeedData();
  if (errors.length > 0) {
    console.error(`Seed data failed validation (${errors.length} problem(s)):\n`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  console.log("Seed data validated.");

  const driver: Driver = neo4j.driver(
    COGNODB_URI,
    neo4j.auth.basic(COGNODB_USERNAME, COGNODB_PASSWORD),
    { disableLosslessIntegers: true },
  );

  const sessionConfig = COGNODB_DATABASE ? { database: COGNODB_DATABASE } : {};

  const run = async (
    cypher: string,
    params: Record<string, unknown> = {},
  ): Promise<QueryResult> => {
    const session = driver.session(sessionConfig);
    try {
      return await session.run(cypher, params);
    } finally {
      await session.close();
    }
  };

  try {
    await driver.verifyConnectivity(sessionConfig);
    console.log(`Connected to ${new URL(COGNODB_URI).host}`);

    if (reset) {
      await run(RESET);
      console.log("Reset: existing graph deleted.");
    }

    for (const constraint of constraints) await run(constraint);
    console.log(`Constraints ensured (${constraints.length}).`);

    const rows = buildRows();

    await run(MERGE_DOMAINS, { rows: domains });
    console.log(`  Domain          ${domains.length}`);

    await run(MERGE_TECHNOLOGIES, { rows: technologies });
    console.log(`  Technology      ${technologies.length}`);

    await run(MERGE_PROJECTS, { rows: projects });
    console.log(`  Project         ${projects.length}`);

    await run(MERGE_DEVELOPERS, { rows: developers });
    console.log(`  Developer       ${developers.length}`);

    await run(MERGE_BELONGS_TO, { rows: rows.belongsTo });
    console.log(`  BELONGS_TO      ${rows.belongsTo.length}`);

    await run(MERGE_PROJECT_USES, { rows: rows.projectUses });
    console.log(`  USES            ${rows.projectUses.length}`);

    await run(MERGE_RELATED_TO, { rows: technologyRelations });
    console.log(`  RELATED_TO      ${technologyRelations.length}`);

    await run(MERGE_KNOWS, { rows: rows.knows });
    console.log(`  KNOWS           ${rows.knows.length}`);

    await run(MERGE_WORKED_ON, { rows: rows.workedOn });
    console.log(`  WORKED_ON       ${rows.workedOn.length}`);

    // Remove anything the dataset no longer claims.
    const pruned = await Promise.all([
      run(PRUNE_NODES("Developer"), { ids: developers.map((d) => d.id) }),
      run(PRUNE_NODES("Technology"), { ids: technologies.map((t) => t.id) }),
      run(PRUNE_NODES("Project"), { ids: projects.map((p) => p.id) }),
      run(PRUNE_NODES("Domain"), { ids: domains.map((d) => d.id) }),
      run(PRUNE_KNOWS, {
        pairs: rows.knows.map((r) => `${r.developerId}|${r.technologyId}`),
      }),
      run(PRUNE_WORKED_ON, {
        pairs: rows.workedOn.map((r) => `${r.developerId}|${r.projectId}`),
      }),
      run(PRUNE_USES, {
        pairs: rows.projectUses.map((r) => `${r.projectId}|${r.technologyId}`),
      }),
      run(PRUNE_BELONGS_TO, {
        pairs: rows.belongsTo.map((r) => `${r.projectId}|${r.domainId}`),
      }),
      run(PRUNE_RELATED_TO, {
        pairs: technologyRelations.map((r) => `${r.from}|${r.to}`),
      }),
    ]);

    const removed = pruned.reduce(
      (total, result) =>
        total +
        result.summary.counters.updates().nodesDeleted +
        result.summary.counters.updates().relationshipsDeleted,
      0,
    );
    console.log(`  pruned          ${removed} stale node(s)/relationship(s)`);

    await run(CLEAR_COLLABORATIONS);
    await run(DERIVE_COLLABORATIONS);

    const counts = (await run(COUNTS)).records[0]?.toObject() ?? {};
    console.log("\nGraph now contains:");
    for (const [key, value] of Object.entries(counts)) {
      console.log(`  ${key.padEnd(18)} ${value}`);
    }
    console.log("");
  } finally {
    await driver.close();
  }
}

main().catch((error) => {
  console.error("\nSeed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
