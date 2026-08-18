# Developer Skill Graph

A graph-based explorer for a developer ecosystem: who knows which technologies, what
they have built, who they have built it with, and what they should probably learn next.

Backed by **CognoDB** (openCypher over the Bolt protocol) and queried with the official
**`neo4j-driver`**. Every database read happens on the server; the browser never sees a
connection string.

> **Live demo:** _not yet deployed_ — see [Deployment](#deployment) for the exact steps.

![Overview page showing graph statistics and most-adopted technologies](docs/screenshots/overview.png)

---

## Contents

- [What it does](#what-it-does)
- [Stack](#stack)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Graph data model](#graph-data-model)
- [Query showcase](#query-showcase)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Error handling](#error-handling)
- [Security](#security)
- [Accessibility and responsiveness](#accessibility-and-responsiveness)
- [What has been verified](#what-has-been-verified)
- [Deployment](#deployment)

---

## What it does

| Area | Capability |
| --- | --- |
| **Developers** | List and search, profile, skills by category, project history, collaborators, **similar developers**, **multi-hop skill recommendations** |
| **Technologies** | List, search, category filter, adopters ranked by proficiency, projects using it, **declared relations** and **co-occurrence discovery** |
| **Projects** | List, search, domain filter, technology stack split by importance, team with roles and tenure, **related projects** by shared stack *and* shared people |
| **Graph** | Interactive force-directed explorer — anchor on any node, traverse 1–3 hops, inspect relationships, jump to detail pages |

![Developer detail page with skills, recommendations and similarity](docs/screenshots/developer-detail.png)

---

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.3 (App Router, Turbopack, React 19.2) |
| Language | TypeScript (strict) |
| State | Redux Toolkit + React Redux, async via `createAsyncThunk` |
| UI | Tailwind CSS v4, shadcn/ui, Lucide icons |
| Visualisation | `d3-force` layout rendered as themeable SVG |
| Database | CognoDB via official `neo4j-driver` v6 (Bolt) |

The CognoDB instance used for development reports as **Neo4j/5.26.0 over Bolt 5.4**, so
the full Cypher 5 surface is available. Queries nevertheless stay inside portable
openCypher — no APOC, no GDS — so nothing here depends on vendor extensions.

---

## Quick start

**Prerequisites:** Node.js 20+, Yarn 1.x, and a CognoDB instance.

```bash
# 1. Install
yarn install

# 2. Configure credentials
cp env.example .env
#    then fill in COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD

# 3. Confirm the database is reachable and supports what the app needs
yarn smoke

# 4. Load the dataset (idempotent — safe to re-run)
yarn seed

# 5. Run
yarn dev            # http://localhost:3000
```

`yarn smoke` runs an 11-point capability check against the live instance —
connectivity, auth, parameter binding, integer handling, constraint creation,
variable-length traversal, aggregation and cleanup — so a misconfigured connection
fails immediately with a clear message instead of surfacing later as a broken page.

---

## Environment variables

All server-only. **None are prefixed with `NEXT_PUBLIC_`**, so Next.js cannot inline
them into a client bundle even by accident.

| Variable | Required | Example |
| --- | --- | --- |
| `COGNODB_URI` | yes | `bolt+s://your-instance.databases.cognodb.com` |
| `COGNODB_USERNAME` | yes | `your-username` |
| `COGNODB_PASSWORD` | yes | `your-password` |
| `COGNODB_DATABASE` | no | only if your instance uses a non-default database name |

Credentials are resolved **lazily**, not at module load. A missing variable therefore
becomes a handled `503` at request time rather than a failed build — which is what lets
the production build run in CI with no database access at all.

> The URI scheme (`bolt+s://`) already declares TLS, so the driver is not given
> `encrypted`/`trust` options; passing both makes `neo4j-driver` throw.

---

## Scripts

| Script | What it does |
| --- | --- |
| `yarn dev` | Development server |
| `yarn build` | Production build (**no database access required**) |
| `yarn start` | Serve the production build |
| `yarn lint` | ESLint (flat config) |
| `yarn typecheck` | `next typegen` then `tsc --noEmit` |
| `yarn seed` | Load the dataset; `--reset` wipes first |
| `yarn smoke` | Capability check against the live database |

`typecheck` is preceded by `next typegen` because Next 16 generates the global
`PageProps` / `LayoutProps` / `RouteContext` helpers into `.next/types`. Without it, a
clean checkout fails to typecheck until something has run a build.

---

## Graph data model

```mermaid
graph LR
  DEV["Developer"]
  TECH["Technology"]
  PROJ["Project"]
  DOM["Domain"]

  DEV -->|KNOWS| TECH
  DEV -->|WORKED_ON| PROJ
  DEV -->|COLLABORATED_WITH| DEV
  PROJ -->|USES| TECH
  PROJ -->|BELONGS_TO| DOM
  TECH -->|RELATED_TO| TECH
```

Relationship properties are listed in the tables below; the diagram shows topology only.

### Nodes

| Label | Count | Key properties |
| --- | --- | --- |
| `Developer` | 40 | `id`, `name`, `title`, `location`, `yearsExperience`, `bio`, `avatarSeed` |
| `Technology` | 37 | `id`, `name`, `category`, `description` |
| `Project` | 25 | `id`, `name`, `description`, `status`, `startedYear`, `repoUrl` |
| `Domain` | 8 | `id`, `name`, `description` |

### Relationships

| Type | Direction | Count | Properties |
| --- | --- | --- | --- |
| `KNOWS` | Developer → Technology | 229 | `proficiency` (1–5), `yearsUsed` |
| `WORKED_ON` | Developer → Project | 95 | `role`, `fromYear`, `toYear`, `contributions` |
| `COLLABORATED_WITH` | Developer ↔ Developer | 120 | `projectCount`, `sharedProjects` |
| `USES` | Project → Technology | 121 | `importance` (`core` / `supporting`) |
| `BELONGS_TO` | Project → Domain | 25 | — |
| `RELATED_TO` | Technology → Technology | 37 | `kind` (`builds_on` / `alternative` / `complements`), `strength` |

**Two modelling decisions worth calling out:**

`COLLABORATED_WITH` is **derived, not authored**. The seed computes it from shared
`WORKED_ON` edges, writes one edge per pair (`a.id < b.id` so there are no duplicates),
and every query matches it undirected. It is a materialised convenience, so the seed
clears and rebuilds it on each run rather than letting stale collaborations accumulate.

`RELATED_TO` is **directional in meaning but shown from both ends**. Queries match it
undirected and return `startNode(r).id = t.id AS isOutgoing` alongside `kind`, so the
same edge renders as "TypeScript builds on JavaScript" from either page. Without that
flag, JavaScript's page would claim it builds on TypeScript.

Uniqueness constraints exist on `id` for all four labels; every seed write is a `MERGE`
on `id`, so re-seeding converges rather than duplicating.

---

## Query showcase

Every query is parameterised. No user input is ever concatenated into Cypher.

### 1. Multi-hop skill recommendation — the query that is awkward in SQL

> *"Which technologies do the people I work with — and the people **they** work with, up
> to three hops out — know, that I don't?"*

```cypher
MATCH (me:Developer {id: $id})-[:KNOWS]->(known:Technology)
WITH me, collect(DISTINCT known.id) AS knownIds

MATCH (me)-[:COLLABORATED_WITH*1..3]-(peer:Developer)
WHERE peer.id <> me.id

MATCH (peer)-[k:KNOWS]->(t:Technology)
WHERE NOT t.id IN knownIds

WITH t, count(DISTINCT peer) AS peerCount, avg(k.proficiency) AS avgProficiency
RETURN t.id AS id, t.name AS name, t.category AS category, peerCount, avgProficiency
ORDER BY peerCount DESC, avgProficiency DESC, t.name ASC
LIMIT $limit
```

Real output for a Go/infrastructure engineer:

```
Redis        database         peers=9  avg=3.48
Docker       infrastructure   peers=7  avg=4.41
TypeScript   language         peers=7  avg=3.31
AWS          infrastructure   peers=6  avg=4.21
Rust         language         peers=6  avg=4.08
```

<details>
<summary><strong>The relational equivalent</strong></summary>

```sql
WITH RECURSIVE peers(id, depth) AS (
        SELECT collaborator_id, 1
        FROM   collaborations
        WHERE  developer_id = :developer_id
    UNION                                   -- UNION, not UNION ALL: this is the
        SELECT c.collaborator_id, p.depth + 1  -- only thing preventing infinite
        FROM   collaborations c                -- recursion around a cycle
        JOIN   peers p ON c.developer_id = p.id
        WHERE  p.depth < 3                     -- depth is baked into the SQL text
),
known AS (
    SELECT technology_id FROM developer_skills WHERE developer_id = :developer_id
)
SELECT t.id, t.name, t.category,
       COUNT(DISTINCT ds.developer_id) AS peer_count,
       AVG(ds.proficiency)             AS avg_proficiency
FROM   peers p
JOIN   developer_skills ds ON ds.developer_id = p.id
JOIN   technologies     t  ON t.id = ds.technology_id
WHERE  p.id <> :developer_id
  AND  t.id NOT IN (SELECT technology_id FROM known)
GROUP  BY t.id, t.name, t.category
ORDER  BY peer_count DESC, avg_proficiency DESC
LIMIT  :limit;
```

**What the graph version gets for free:**

- **Cycle handling.** `[*1..3]` will not revisit a relationship within a path. The SQL
  needs `UNION` (not `UNION ALL`) purely as a cycle guard, and that dedupe silently
  changes the semantics of `depth`.
- **Depth as a value.** `p.depth < 3` is part of the query *text*. Changing the traversal
  distance means rewriting SQL; in Cypher it is one of three pre-written patterns
  selected by a switch. (Cypher will not accept `[*1..$depth]` either — see below.)
- **Undirected edges.** `-[:COLLABORATED_WITH*1..3]-` walks the relationship both ways.
  The SQL requires every collaboration stored twice, or a `UNION` of both directions
  inside the recursive term.
- **Readability.** The graph query says what it means in three `MATCH` clauses.

</details>

> **Note on depth:** Cypher does not allow a variable-length bound to come from a
> parameter — `[*1..$depth]` is a syntax error. Rather than building the query string
> from user input, depth selects one of three pre-written constants. Dynamic *shape* is
> chosen by a switch; dynamic *values* are always parameters.

### 2. Developer similarity — Jaccard overlap of skill sets

```cypher
MATCH (me:Developer {id: $id})-[:KNOWS]->(t:Technology)<-[:KNOWS]-(other:Developer)
WHERE other.id <> me.id
WITH me, other, collect(DISTINCT t.name) AS sharedSkills, count(DISTINCT t) AS sharedCount

MATCH (me)-[:KNOWS]->(mine:Technology)
WITH other, sharedSkills, sharedCount, count(DISTINCT mine) AS myTotal

MATCH (other)-[:KNOWS]->(theirs:Technology)
WITH other, sharedSkills, sharedCount, myTotal, count(DISTINCT theirs) AS theirTotal

RETURN other.id AS id, other.name AS name, sharedCount, sharedSkills,
       toFloat(sharedCount) / (myTotal + theirTotal - sharedCount) AS similarity
ORDER BY similarity DESC, sharedCount DESC
LIMIT $limit
```

The join *is* the graph: candidates are found by walking
`Developer → Technology → Developer`, so there is no join table to scan.

### 3. Technology co-occurrence — `Technology → Project ← Technology`

Finds what actually ships alongside a technology, independently of any relationship
somebody remembered to declare.

```cypher
MATCH (t:Technology {id: $id})<-[:USES]-(p:Project)-[:USES]->(other:Technology)
WHERE other.id <> t.id
WITH other, count(DISTINCT p) AS sharedProjects
RETURN other.id AS id, other.name AS name, other.category AS category, sharedProjects
ORDER BY sharedProjects DESC, other.name ASC
LIMIT $limit
```

### 4. Related projects — two kinds of overlap at once

`Project → Technology ← Project` for stack similarity, and
`Project ← Developer → Project` for team overlap, scored together:

```cypher
MATCH (p:Project {id: $id})-[:USES]->(t:Technology)<-[:USES]-(other:Project)
WHERE other.id <> p.id
WITH p, other, collect(DISTINCT t.name) AS sharedTechnologies, count(DISTINCT t) AS sharedCount

OPTIONAL MATCH (p)<-[:WORKED_ON]-(d:Developer)-[:WORKED_ON]->(other)
WITH other, sharedTechnologies, sharedCount, count(DISTINCT d) AS sharedPeople

OPTIONAL MATCH (other)-[:BELONGS_TO]->(dom:Domain)
RETURN other.id AS id, other.name AS name, other.status AS status, dom.name AS domainName,
       sharedTechnologies, sharedCount, sharedPeople
ORDER BY sharedCount DESC, sharedPeople DESC
LIMIT $limit
```

This is why *Solaris Grid* outranks *Quartz Risk Engine* as a neighbour of
*Meridian Routing*: both share three technologies, but only Solaris Grid also shares two
contributors. In SQL that is two self-joins through two join tables with separate
group-bys, then merging the result sets in application code.

### Traversal coverage

All eight traversals the brief asks for are exercised:

| # | Traversal | Where |
| --- | --- | --- |
| 1 | Developer → Technology | Developer skills, technology adopters |
| 2 | Developer → Project | Project history, project team |
| 3 | Developer → Project → Technology | Project stack on a developer's projects |
| 4 | Developer → Technology ← Developer | Similar developers (Jaccard) |
| 5 | Technology → Project ← Technology | Technology co-occurrence |
| 6 | Technology → Technology | Declared `RELATED_TO` relations |
| 7 | Developer similarity | Jaccard over shared skills |
| 8 | Related skill discovery | Multi-hop recommendation through collaborators |

---

## Architecture

The browser **never** connects to CognoDB and **never** imports the Neo4j driver.

```mermaid
flowchart TD
  A["Server Component<br/>app/developers/[id]/page.tsx"]
  B["Client feature component<br/>DeveloperDetailView"]
  C["createAsyncThunk<br/>developer-thunks.ts"]
  D["Route Handler<br/>app/api/developers/[id]/route.ts"]
  E["Server function<br/>get-developer-detail.ts"]
  F["Query<br/>developer-detail-queries.ts"]
  G["Driver layer<br/>lib/db/neo4j.ts · read.ts"]
  H[("CognoDB")]

  A -->|"await params → id"| B
  B -->|dispatch| C
  C -->|"fetch()"| D
  D -->|validate, map status| E
  E -->|"runRead(cypher, params, map)"| F
  F --> G
  G -->|Bolt| H
  H -.->|"records → DTO → { data } → slice → selector"| B

  subgraph browser ["Browser"]
    B
    C
  end
  subgraph server ["Server only"]
    D
    E
    F
    G
  end
```

### Responsibility split

| Layer | Owns | Never does |
| --- | --- | --- |
| **Thunk** | HTTP request, interpreting the envelope, dispatching state | Touch the driver or contain Cypher |
| **Route handler** | Input validation, status codes, response shape | Business logic |
| **Server function** | Feature logic, record → DTO mapping | Own the HTTP contract |
| **Query** | Cypher, traversal, parameters | Anything else |
| **Driver layer** | Connection pooling, sessions | Know about features |

### Redux

State is feature-scoped and lives under `store/features/*/{slice,thunks,selectors}` —
separated per feature, never grouped by technical role — with a single
async shape reused everywhere:

```ts
type AsyncStatus = "idle" | "loading" | "succeeded" | "failed";
interface AsyncBlock<T> { data: T; status: AsyncStatus; error: AppError | null }
```

Independently-loading regions get their own block. A developer detail page runs **three**
requests: the profile (one traversal from a single anchor, so profile + skills + projects
+ collaborators arrive together) plus similarity and recommendations, which are the
expensive multi-hop queries and get their own skeletons rather than blocking the page.

The store is created by a **factory**, not a module singleton — a shared instance would
leak one request's state into the next on a warm server. Only genuinely shared state
lives in Redux; input keystrokes, open/closed state and pan/zoom stay local.

---

## Project structure

```
src/
├── app/                        routes + thin API handlers
│   ├── error.tsx  global-error.tsx  not-found.tsx
│   └── api/{developers,technologies,projects,graph,health}/
├── components/
│   ├── ui/                     shadcn primitives (generic, no domain types)
│   └── shared/                 PageHeader · AsyncBoundary · Loading/Empty/ErrorState
│                               SearchInput · StatCard · PersonAvatar · SkipLink
├── features/
│   ├── developers/             components · queries · server · types · utils
│   ├── technologies/           (same shape)
│   ├── projects/               (same shape)
│   └── graph/                  (same shape)
├── store/
│   ├── index.ts  hooks.ts  store-provider.tsx
│   └── features/               one folder per feature, each owning its own
│       ├── developers/         developer-slice · developer-thunks · developer-selectors
│       ├── technologies/       technology-slice · technology-thunks · technology-selectors
│       ├── projects/           project-slice · project-thunks · project-selectors
│       └── graph/              graph-slice · graph-thunks · graph-selectors
├── lib/
│   ├── db/                     neo4j.ts (driver singleton) · read.ts · map helpers
│   ├── env/                    server-env.ts (lazy, server-only)
│   └── http/                   api-error.ts · api-response.ts · request-client.ts
└── scripts/
    ├── seed/                   seed.ts · validate.ts · constraints.ts · data/
    └── smoke-test.ts
```

Redux is grouped under `store/` so the whole state tree is discoverable in one place,
while each feature still owns a separate slice, thunk and selector file — the grouping
is by feature, not by technical role. Features never import each other's Redux. Cross-feature navigation is links, not shared
state — a developer's skill badge links to `/technologies/[id]` rather than dispatching
into the technologies slice. `PersonAvatar` sits in `components/shared/` only because
three separate features render it and it takes plain strings, not a `Developer`.

---

## Error handling

Every route returns one of two shapes. Raw driver errors are logged server-side and
**never** serialised to the client.

```jsonc
{ "data": { /* ... */ } }
{ "error": { "code": "DB_UNAVAILABLE", "message": "…" } }
```

| Code | HTTP | Raised when |
| --- | --- | --- |
| `BAD_REQUEST` | 400 | Malformed query parameter |
| `NOT_FOUND` | 404 | No node with that id |
| `DB_UNAVAILABLE` | 503 | Unreachable, auth failure, or missing credentials |
| `QUERY_TIMEOUT` | 504 | Traversal exceeded CognoDB's query deadline |
| `QUERY_FAILED` | 500 | Anything else |
| `NETWORK_ERROR` | — | Client-side only: the request never reached a route |

`QUERY_TIMEOUT` is checked **before** `DB_UNAVAILABLE`, because a deadline is also a
transient `Neo4jError` — but the useful advice is "ask for less", not "try again later".

With bad credentials the server log shows
`Neo4jError: The client is unauthorized due to authentication failure`, while the client
receives only *"The graph database is currently unreachable. Please try again in a
moment."*

Every async region renders **loading → empty → error → content** through one shared
`AsyncBoundary`. A page-level retry re-dispatches every request that page owns, so a
single click recovers a detail page rather than leaving side panels broken.

![Error state shown when the database is unreachable](docs/screenshots/error-state.png)

---

## Security

- `lib/db/*` and `lib/env/*` open with `import "server-only"` — if a client module ever
  imports them transitively, the **build fails** rather than shipping credentials.
- `serverExternalPackages: ["neo4j-driver"]` keeps the driver out of the bundler.
- Credentials use `COGNODB_*` names with **no** `NEXT_PUBLIC_` prefix.
- Every value reaching Cypher is a bound parameter, including `limit` and traversal
  depth. Where a dynamic query shape is genuinely needed, it is chosen from a closed set
  of pre-written constants.
- Traversal depth is clamped **server-side** to 1–3; the client cannot request an
  unbounded fan-out.
- Verified after every build: `grep -rl "neo4j\|COGNODB\|bolt+s" .next/static/` → **0
  matches**.

---

## Accessibility and responsiveness

- Skip links to main content, and past the graph canvas — which can present ~100
  focusable nodes at depth 3.
- Graph nodes are keyboard-reachable with a visible focus ring, and activate with
  <kbd>Enter</kbd>/<kbd>Space</kbd>.
- One `h1` per page and **zero heading-level skips** across all routes.
- Every button, link and input has an accessible name; result counts announce via
  `aria-live`.
- **Zero horizontal overflow** at 375 / 768 / 1280 px.
- On small screens the graph hides non-focus node labels — they are sized in viewBox
  units, so a 900-unit canvas scaled to ~340 px would render 10 px text at roughly 4 px.
  Tapping a node opens the inspector instead.

![Graph explorer with node inspector](docs/screenshots/graph-explorer.png)

---

## What has been verified

| Check | Result |
| --- | --- |
| Database capability smoke test | 11/11 pass against the live instance |
| Seed idempotency | Identical counts across consecutive runs; prune reports 0 at steady state |
| API routes with database down | 15/15 return `503`, **0** leak internals |
| Page routes with database down | 8/8 keep the shell, offer retry, **0** blank screens |
| Recovery after outage | Single retry fully restores all three detail page types |
| Heading structure | 0 skips across 8 routes |
| Horizontal overflow | 0 at 375 / 768 / 1280 px |
| Console errors | 0 across 8 routes × 2 viewports |
| Client bundle | 0 chunks referencing the driver or credentials |
| `typecheck` / `lint` / `build` | Clean |

The seed is convergent, not merely idempotent: `MERGE` adds and updates but never
removes, so the seed also **prunes** nodes and relationships the dataset no longer
claims. Without that, deleting a skill from the dataset would leave its `KNOWS` edge in
the graph permanently while a count-equality check kept passing.

---

## Deployment

The production build requires **no database access**, so it runs in CI with no secrets:

```bash
COGNODB_URI= COGNODB_USERNAME= COGNODB_PASSWORD= yarn build   # succeeds
```

Credentials are only needed at request time.

### Vercel

1. Push this repository to GitHub/GitLab.
2. In Vercel, **Add New → Project** and import the repository. The framework preset is
   detected as Next.js; the defaults (`yarn build`, output `.next`) are correct.
3. Under **Settings → Environment Variables**, add the three required variables for
   *Production*, *Preview* and *Development*:

   | Name | Value |
   | --- | --- |
   | `COGNODB_URI` | `bolt+s://…` |
   | `COGNODB_USERNAME` | your username |
   | `COGNODB_PASSWORD` | your password |

   Add `COGNODB_DATABASE` only if your instance uses a non-default database name.
4. Deploy, then seed once against the same instance from your machine:
   ```bash
   yarn seed
   ```
5. Confirm the deployment with `https://<your-app>.vercel.app/api/health`:
   ```json
   { "data": { "status": "ok", "nodeCount": 110, "relationshipCount": 627 } }
   ```

**Networking note:** CognoDB must accept connections from Vercel's serverless IP ranges.
If `/api/health` returns `503` while local development works, check the instance's IP
allowlist first — the application cannot distinguish "blocked by firewall" from
"unreachable".

**Runtime note:** the driver holds a pooled TCP connection, so these routes need the
Node.js runtime (the default). Do not move them to the Edge runtime — `neo4j-driver`
requires Node networking APIs.

---

## Known limitations

- The graph canvas supports pan, zoom, click-to-inspect and double-click-to-recentre,
  but **not** node dragging.
- Search is `CONTAINS`-based rather than a full-text index — appropriate at this dataset
  size, and it keeps the queries portable across openCypher implementations.
- Neighborhood responses are capped at 200 nodes; the UI shows a truncation notice if
  that limit is ever reached.
- Seed data is synthetic but internally consistent — skills are authored to match the
  projects each person worked on, so similarity and recommendation results are
  meaningful rather than random.
