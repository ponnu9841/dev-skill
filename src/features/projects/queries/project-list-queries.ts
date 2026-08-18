/**
 * `ORDER BY u.importance` before the collect puts core technologies first in the
 * card preview ("core" sorts before "supporting"), the same ordering-before-
 * aggregation trick used for developer skills.
 */
export const PROJECT_LIST = `
  MATCH (p:Project)
  WHERE $q = ''
     OR toLower(p.name) CONTAINS toLower($q)
     OR toLower(p.description) CONTAINS toLower($q)

  OPTIONAL MATCH (p)-[:BELONGS_TO]->(dom:Domain)
  WITH p, dom
  WHERE $domainId IS NULL OR dom.id = $domainId

  OPTIONAL MATCH (p)-[u:USES]->(t:Technology)
  WITH p, dom, t, u
  ORDER BY u.importance ASC, t.name ASC
  WITH p, dom, [x IN collect({id: t.id, name: t.name}) WHERE x.id IS NOT NULL] AS technologies

  OPTIONAL MATCH (p)<-[:WORKED_ON]-(d:Developer)
  WITH p, dom, technologies, count(DISTINCT d) AS teamSize

  RETURN p.id AS id,
         p.name AS name,
         p.description AS description,
         p.status AS status,
         p.startedYear AS startedYear,
         p.repoUrl AS repoUrl,
         dom.id AS domainId,
         dom.name AS domainName,
         size(technologies) AS technologyCount,
         [x IN technologies | x.name][0..4] AS topTechnologies,
         teamSize
  ORDER BY p.startedYear DESC, toLower(p.name) ASC
  LIMIT $limit
`;

/** Domain facets for the filter chips, with counts so empty domains show as 0. */
export const PROJECT_DOMAINS = `
  MATCH (dom:Domain)
  OPTIONAL MATCH (dom)<-[:BELONGS_TO]-(p:Project)
  RETURN dom.id AS id,
         dom.name AS name,
         dom.description AS description,
         count(DISTINCT p) AS projectCount
  ORDER BY dom.name ASC
`;
