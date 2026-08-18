/**
 * Declared relationships, matched undirected because a relation is worth showing
 * from both ends — but `RELATED_TO` carries a directional `kind` ("builds_on"),
 * so the direction is returned alongside it. Without `isOutgoing`, JavaScript's
 * page would claim it "builds on TypeScript", which is backwards.
 */
export const DECLARED_RELATIONS = `
  MATCH (t:Technology {id: $id})-[r:RELATED_TO]-(other:Technology)
  RETURN other.id AS id,
         other.name AS name,
         other.category AS category,
         r.kind AS kind,
         r.strength AS strength,
         startNode(r).id = t.id AS isOutgoing
  ORDER BY r.strength DESC, other.name ASC
  LIMIT $limit
`;

/**
 * Technology → Project ← Technology.
 *
 * Discovers which technologies actually ship alongside this one, independently
 * of any relationship somebody remembered to declare. In a relational schema
 * this is a self-join of project_technologies against itself plus a group-by;
 * here it is the shape of the pattern itself.
 */
export const CO_OCCURRING_TECHNOLOGIES = `
  MATCH (t:Technology {id: $id})<-[:USES]-(p:Project)-[:USES]->(other:Technology)
  WHERE other.id <> t.id
  WITH other, count(DISTINCT p) AS sharedProjects
  RETURN other.id AS id,
         other.name AS name,
         other.category AS category,
         sharedProjects
  ORDER BY sharedProjects DESC, other.name ASC
  LIMIT $limit
`;
