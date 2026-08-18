export const PROJECT_PROFILE = `
  MATCH (p:Project {id: $id})
  OPTIONAL MATCH (p)-[:BELONGS_TO]->(dom:Domain)
  OPTIONAL MATCH (p)-[:USES]->(t:Technology)
  WITH p, dom, count(DISTINCT t) AS technologyCount
  OPTIONAL MATCH (p)<-[:WORKED_ON]-(d:Developer)
  RETURN p.id AS id,
         p.name AS name,
         p.description AS description,
         p.status AS status,
         p.startedYear AS startedYear,
         p.repoUrl AS repoUrl,
         dom.id AS domainId,
         dom.name AS domainName,
         dom.description AS domainDescription,
         technologyCount,
         count(DISTINCT d) AS teamSize
`;

export const PROJECT_NAME = `
  MATCH (p:Project {id: $id})
  RETURN p.name AS name, p.description AS description
`;

export const PROJECT_TECHNOLOGIES = `
  MATCH (p:Project {id: $id})-[u:USES]->(t:Technology)
  OPTIONAL MATCH (t)<-[:KNOWS]-(d:Developer)
  WITH t, u, count(DISTINCT d) AS developerCount
  RETURN t.id AS id,
         t.name AS name,
         t.category AS category,
         u.importance AS importance,
         developerCount
  ORDER BY u.importance ASC, developerCount DESC, t.name ASC
`;

export const PROJECT_TEAM = `
  MATCH (p:Project {id: $id})<-[w:WORKED_ON]-(d:Developer)
  RETURN d.id AS id,
         d.name AS name,
         d.title AS title,
         d.avatarSeed AS avatarSeed,
         w.role AS role,
         w.fromYear AS fromYear,
         w.toYear AS toYear,
         w.contributions AS contributions
  ORDER BY w.fromYear ASC, d.name ASC
`;
