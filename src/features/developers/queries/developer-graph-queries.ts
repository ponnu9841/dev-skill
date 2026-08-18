/**
 * Developer similarity, scored by Jaccard overlap of skill sets.
 *
 *   similarity = |shared| / (|mine| + |theirs| - |shared|)
 *
 * The join is the graph itself: two developers are connected through any
 * Technology they both KNOW, so the candidate set is found by walking
 * Developer → Technology → Developer rather than by scanning a join table.
 */
export const SIMILAR_DEVELOPERS = `
  MATCH (me:Developer {id: $id})-[:KNOWS]->(t:Technology)<-[:KNOWS]-(other:Developer)
  WHERE other.id <> me.id
  WITH me, other, collect(DISTINCT t.name) AS sharedSkills, count(DISTINCT t) AS sharedCount

  MATCH (me)-[:KNOWS]->(mine:Technology)
  WITH other, sharedSkills, sharedCount, count(DISTINCT mine) AS myTotal

  MATCH (other)-[:KNOWS]->(theirs:Technology)
  WITH other, sharedSkills, sharedCount, myTotal, count(DISTINCT theirs) AS theirTotal

  RETURN other.id AS id,
         other.name AS name,
         other.title AS title,
         other.avatarSeed AS avatarSeed,
         sharedCount,
         sharedSkills,
         toFloat(sharedCount) / (myTotal + theirTotal - sharedCount) AS similarity
  ORDER BY similarity DESC, sharedCount DESC, other.name ASC
  LIMIT $limit
`;

/**
 * Transitive skill recommendation — the query that is genuinely awkward in SQL.
 *
 * "Which technologies do the people I work with (and the people *they* work with,
 * up to three hops out) know, that I don't?"
 *
 * `[:COLLABORATED_WITH*1..3]` is a variable-length traversal: the engine walks one
 * to three hops and handles cycle detection itself. The equivalent in SQL is a
 * recursive CTE with a manually maintained visited-set, an explicit depth guard,
 * and a self-join per hop — and the traversal depth stops being a parameter and
 * starts being a property of how the query was written.
 *
 * Depth is capped in the server function, not taken from the client: CognoDB
 * enforces a query deadline, and an unbounded fan-out will hit it.
 */
export const RECOMMENDED_SKILLS = `
  MATCH (me:Developer {id: $id})-[:KNOWS]->(known:Technology)
  WITH me, collect(DISTINCT known.id) AS knownIds

  MATCH (me)-[:COLLABORATED_WITH*1..3]-(peer:Developer)
  WHERE peer.id <> me.id

  MATCH (peer)-[k:KNOWS]->(t:Technology)
  WHERE NOT t.id IN knownIds

  WITH t,
       count(DISTINCT peer) AS peerCount,
       avg(k.proficiency) AS avgProficiency
  RETURN t.id AS id,
         t.name AS name,
         t.category AS category,
         peerCount,
         avgProficiency
  ORDER BY peerCount DESC, avgProficiency DESC, t.name ASC
  LIMIT $limit
`;
