/**
 * Developer list query.
 *
 * Both filters are expressed as parameters rather than by concatenating Cypher:
 * an empty `$q` matches everything, and a null `$skillId` skips the skill filter.
 * That keeps one query for every filter combination and leaves no path where user
 * input reaches the query string.
 *
 * `ORDER BY k.proficiency DESC` before the `collect` is deliberate — ordering a
 * list inline afterwards needs APOC, whereas ordering rows before aggregation is
 * plain Cypher and preserves that order inside the collected list.
 */
export const DEVELOPER_LIST = `
  MATCH (d:Developer)
  WHERE $q = ''
     OR toLower(d.name) CONTAINS toLower($q)
     OR toLower(d.title) CONTAINS toLower($q)
     OR toLower(d.location) CONTAINS toLower($q)

  OPTIONAL MATCH (d)-[k:KNOWS]->(t:Technology)
  WITH d, t, k
  ORDER BY k.proficiency DESC, t.name ASC
  WITH d, [x IN collect({id: t.id, name: t.name}) WHERE x.id IS NOT NULL] AS skills

  WITH d, skills
  WHERE $skillId IS NULL OR $skillId IN [s IN skills | s.id]

  OPTIONAL MATCH (d)-[:WORKED_ON]->(p:Project)
  WITH d, skills, count(DISTINCT p) AS projectCount

  OPTIONAL MATCH (d)-[:COLLABORATED_WITH]-(c:Developer)
  WITH d, skills, projectCount, count(DISTINCT c) AS collaboratorCount

  RETURN d.id AS id,
         d.name AS name,
         d.title AS title,
         d.location AS location,
         d.yearsExperience AS yearsExperience,
         d.avatarSeed AS avatarSeed,
         size(skills) AS skillCount,
         [s IN skills | s.name][0..4] AS topSkills,
         projectCount,
         collaboratorCount
  ORDER BY toLower(d.name) ASC
  LIMIT $limit
`;
