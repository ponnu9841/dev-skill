/**
 * Overview queries.
 *
 * Counts are collected by grouping over labels and relationship types rather than
 * chaining `MATCH (:Developer) WITH count(...)` clauses. A chain like that returns
 * *no rows at all* the moment one label has zero nodes, which would turn an empty
 * database into a confusing "not found" instead of an honest set of zeroes.
 */

export const NODE_COUNTS_BY_LABEL = `
  MATCH (n)
  WITH labels(n)[0] AS label, count(*) AS total
  RETURN collect({label: label, total: total}) AS counts
`;

export const RELATIONSHIP_COUNTS_BY_TYPE = `
  MATCH ()-[r]->()
  WITH type(r) AS type, count(*) AS total
  RETURN collect({type: type, total: total}) AS counts
`;

export const TOP_TECHNOLOGIES = `
  MATCH (t:Technology)
  OPTIONAL MATCH (t)<-[:KNOWS]-(d:Developer)
  WITH t, count(DISTINCT d) AS developerCount
  OPTIONAL MATCH (t)<-[:USES]-(p:Project)
  WITH t, developerCount, count(DISTINCT p) AS projectCount
  RETURN t.id AS id,
         t.name AS name,
         t.category AS category,
         developerCount,
         projectCount
  ORDER BY developerCount DESC, projectCount DESC, t.name ASC
  LIMIT $limit
`;
