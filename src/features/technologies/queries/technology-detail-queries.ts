export const TECHNOLOGY_PROFILE = `
  MATCH (t:Technology {id: $id})
  OPTIONAL MATCH (t)<-[k:KNOWS]-(d:Developer)
  WITH t, count(DISTINCT d) AS developerCount, avg(k.proficiency) AS avgProficiency
  OPTIONAL MATCH (t)<-[:USES]-(p:Project)
  WITH t, developerCount, avgProficiency, count(DISTINCT p) AS projectCount
  OPTIONAL MATCH (t)-[:RELATED_TO]-(r:Technology)
  RETURN t.id AS id,
         t.name AS name,
         t.category AS category,
         t.description AS description,
         developerCount,
         projectCount,
         coalesce(avgProficiency, 0.0) AS avgProficiency,
         count(DISTINCT r) AS relatedCount
`;

export const TECHNOLOGY_NAME = `
  MATCH (t:Technology {id: $id})
  RETURN t.name AS name, t.description AS description
`;

/** Requirement: Developer → Technology, read from the technology's side. */
export const TECHNOLOGY_ADOPTERS = `
  MATCH (t:Technology {id: $id})<-[k:KNOWS]-(d:Developer)
  RETURN d.id AS id,
         d.name AS name,
         d.title AS title,
         d.avatarSeed AS avatarSeed,
         k.proficiency AS proficiency,
         k.yearsUsed AS yearsUsed
  ORDER BY k.proficiency DESC, k.yearsUsed DESC, d.name ASC
`;

export const TECHNOLOGY_PROJECTS = `
  MATCH (t:Technology {id: $id})<-[u:USES]-(p:Project)
  OPTIONAL MATCH (p)-[:BELONGS_TO]->(dom:Domain)
  OPTIONAL MATCH (p)<-[:WORKED_ON]-(d:Developer)
  WITH p, u, dom, count(DISTINCT d) AS teamSize
  RETURN p.id AS id,
         p.name AS name,
         p.description AS description,
         p.status AS status,
         p.startedYear AS startedYear,
         u.importance AS importance,
         dom.id AS domainId,
         dom.name AS domainName,
         teamSize
  ORDER BY u.importance ASC, p.startedYear DESC, p.name ASC
`;
