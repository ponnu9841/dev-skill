export const TECHNOLOGY_LIST = `
  MATCH (t:Technology)
  WHERE ($q = ''
         OR toLower(t.name) CONTAINS toLower($q)
         OR toLower(t.description) CONTAINS toLower($q))
    AND ($category IS NULL OR t.category = $category)

  OPTIONAL MATCH (t)<-[:KNOWS]-(d:Developer)
  WITH t, count(DISTINCT d) AS developerCount

  OPTIONAL MATCH (t)<-[:USES]-(p:Project)
  WITH t, developerCount, count(DISTINCT p) AS projectCount

  OPTIONAL MATCH (t)-[:RELATED_TO]-(r:Technology)

  RETURN t.id AS id,
         t.name AS name,
         t.category AS category,
         t.description AS description,
         developerCount,
         projectCount,
         count(DISTINCT r) AS relatedCount
  ORDER BY developerCount DESC, toLower(t.name) ASC
  LIMIT $limit
`;
