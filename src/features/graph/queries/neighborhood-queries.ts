/**
 * Neighborhood traversal.
 *
 * Cypher does not allow the bounds of a variable-length pattern to come from a
 * parameter — `[*1..$depth]` is a syntax error. Rather than building the query
 * string from user input, depth selects one of three pre-written constants.
 * This is the closed-set rule: dynamic *shape* is chosen by a switch, dynamic
 * *values* are always parameters.
 *
 * Depth is capped at 3 because CognoDB enforces a query deadline and an
 * anchored traversal past that point starts fanning out across most of the graph.
 */
const NEIGHBORHOOD_NODES_1 = `
  MATCH (start) WHERE start.id = $nodeId
  OPTIONAL MATCH (start)-[*1..1]-(n)
  WITH start, collect(DISTINCT n) AS reached
  WITH [start] + reached AS found
  UNWIND found AS node
  WITH DISTINCT node
  LIMIT $limit
  RETURN node.id AS id,
         labels(node)[0] AS label,
         node.name AS name,
         node.title AS title,
         node.category AS category,
         node.status AS status
`;

const NEIGHBORHOOD_NODES_2 = NEIGHBORHOOD_NODES_1.replace("[*1..1]", "[*1..2]");
const NEIGHBORHOOD_NODES_3 = NEIGHBORHOOD_NODES_1.replace("[*1..1]", "[*1..3]");

const BY_DEPTH: Record<number, string> = {
  1: NEIGHBORHOOD_NODES_1,
  2: NEIGHBORHOOD_NODES_2,
  3: NEIGHBORHOOD_NODES_3,
};

export const MIN_DEPTH = 1;
export const MAX_DEPTH = 3;

export function neighborhoodNodesQuery(depth: number): string {
  const query = BY_DEPTH[depth];
  if (!query) {
    throw new Error(`Unsupported traversal depth: ${depth}`);
  }
  return query;
}

/**
 * Edges among an already-resolved node set. Scoping to `$ids` means this never
 * walks the graph again — it only reports which of the returned nodes connect.
 */
export const NEIGHBORHOOD_LINKS = `
  MATCH (a)-[r]->(b)
  WHERE a.id IN $ids AND b.id IN $ids
  RETURN a.id AS source,
         b.id AS target,
         type(r) AS type
`;

/**
 * Starting points. With an empty `$q` this returns the most-connected nodes,
 * which doubles as the default suggestion list when nothing is focused yet.
 */
export const GRAPH_NODE_SEARCH = `
  MATCH (n)
  WHERE (n:Developer OR n:Technology OR n:Project OR n:Domain)
    AND ($q = '' OR toLower(n.name) CONTAINS toLower($q))
  OPTIONAL MATCH (n)--(m)
  WITH n, count(m) AS degree
  RETURN n.id AS id,
         n.name AS name,
         labels(n)[0] AS label,
         degree
  ORDER BY degree DESC, toLower(n.name) ASC
  LIMIT $limit
`;
