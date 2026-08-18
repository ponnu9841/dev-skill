export const DEVELOPER_PROFILE = `
  MATCH (d:Developer {id: $id})
  OPTIONAL MATCH (d)-[:KNOWS]->(t:Technology)
  WITH d, count(DISTINCT t) AS skillCount
  OPTIONAL MATCH (d)-[:WORKED_ON]->(p:Project)
  WITH d, skillCount, count(DISTINCT p) AS projectCount
  OPTIONAL MATCH (d)-[:COLLABORATED_WITH]-(c:Developer)
  RETURN d.id AS id,
         d.name AS name,
         d.title AS title,
         d.location AS location,
         d.yearsExperience AS yearsExperience,
         d.bio AS bio,
         d.avatarSeed AS avatarSeed,
         skillCount,
         projectCount,
         count(DISTINCT c) AS collaboratorCount
`;

/** Name only — used by generateMetadata, which needs nothing else. */
export const DEVELOPER_NAME = `
  MATCH (d:Developer {id: $id})
  RETURN d.name AS name, d.title AS title
`;

export const DEVELOPER_SKILLS = `
  MATCH (d:Developer {id: $id})-[k:KNOWS]->(t:Technology)
  RETURN t.id AS id,
         t.name AS name,
         t.category AS category,
         k.proficiency AS proficiency,
         k.yearsUsed AS yearsUsed
  ORDER BY k.proficiency DESC, k.yearsUsed DESC, t.name ASC
`;

export const DEVELOPER_PROJECTS = `
  MATCH (d:Developer {id: $id})-[w:WORKED_ON]->(p:Project)
  OPTIONAL MATCH (p)-[:BELONGS_TO]->(dom:Domain)
  OPTIONAL MATCH (p)-[:USES]->(t:Technology)
  WITH p, w, dom, count(DISTINCT t) AS technologyCount
  RETURN p.id AS id,
         p.name AS name,
         p.description AS description,
         p.status AS status,
         p.startedYear AS startedYear,
         w.role AS role,
         w.fromYear AS fromYear,
         w.toYear AS toYear,
         w.contributions AS contributions,
         dom.id AS domainId,
         dom.name AS domainName,
         technologyCount
  ORDER BY w.fromYear DESC, p.name ASC
`;

/**
 * COLLABORATED_WITH is stored in one direction (a.id < b.id) but means the same
 * thing both ways, so it is always matched undirected.
 */
export const DEVELOPER_COLLABORATORS = `
  MATCH (d:Developer {id: $id})-[c:COLLABORATED_WITH]-(other:Developer)
  RETURN other.id AS id,
         other.name AS name,
         other.title AS title,
         other.avatarSeed AS avatarSeed,
         c.projectCount AS projectCount,
         c.sharedProjects AS sharedProjects
  ORDER BY c.projectCount DESC, other.name ASC
`;
