/**
 * Related projects, scored on two independent kinds of overlap at once:
 * a shared technology stack, and shared people.
 *
 *   Project → Technology ← Project     (stack similarity)
 *   Project ← Developer → Project      (team overlap)
 *
 * Both are traversals of the same graph from one anchor. The relational
 * equivalent needs two separate self-joins through two join tables, each with
 * its own group-by, then a merge of the two result sets — and the "how are these
 * two projects connected" answer has to be reassembled in application code.
 */
export const RELATED_PROJECTS = `
  MATCH (p:Project {id: $id})-[:USES]->(t:Technology)<-[:USES]-(other:Project)
  WHERE other.id <> p.id
  WITH p, other, collect(DISTINCT t.name) AS sharedTechnologies, count(DISTINCT t) AS sharedCount

  OPTIONAL MATCH (p)<-[:WORKED_ON]-(d:Developer)-[:WORKED_ON]->(other)
  WITH other, sharedTechnologies, sharedCount, count(DISTINCT d) AS sharedPeople

  OPTIONAL MATCH (other)-[:BELONGS_TO]->(dom:Domain)

  RETURN other.id AS id,
         other.name AS name,
         other.status AS status,
         dom.name AS domainName,
         sharedTechnologies,
         sharedCount,
         sharedPeople
  ORDER BY sharedCount DESC, sharedPeople DESC, other.name ASC
  LIMIT $limit
`;
