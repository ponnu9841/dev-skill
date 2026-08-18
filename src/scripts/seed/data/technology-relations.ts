import type { TechnologyRelationSeed } from "@/scripts/seed/types";

/**
 * Technology-to-technology edges. These power "related skill discovery" and let
 * the graph suggest adjacent tools even when no developer links them yet.
 */
export const technologyRelations: TechnologyRelationSeed[] = [
  { from: "tech-typescript", to: "tech-javascript", kind: "builds_on", strength: 0.95 },
  { from: "tech-nextjs", to: "tech-react", kind: "builds_on", strength: 0.95 },
  { from: "tech-redux", to: "tech-react", kind: "complements", strength: 0.85 },
  { from: "tech-tailwind", to: "tech-react", kind: "complements", strength: 0.7 },
  { from: "tech-vue", to: "tech-react", kind: "alternative", strength: 0.8 },
  { from: "tech-svelte", to: "tech-react", kind: "alternative", strength: 0.75 },
  { from: "tech-svelte", to: "tech-vue", kind: "alternative", strength: 0.65 },
  { from: "tech-nodejs", to: "tech-javascript", kind: "builds_on", strength: 0.9 },
  { from: "tech-react", to: "tech-javascript", kind: "builds_on", strength: 0.8 },

  { from: "tech-django", to: "tech-python", kind: "builds_on", strength: 0.9 },
  { from: "tech-fastapi", to: "tech-python", kind: "builds_on", strength: 0.9 },
  { from: "tech-fastapi", to: "tech-django", kind: "alternative", strength: 0.75 },
  { from: "tech-pytorch", to: "tech-python", kind: "builds_on", strength: 0.85 },
  { from: "tech-tensorflow", to: "tech-python", kind: "builds_on", strength: 0.85 },
  { from: "tech-pytorch", to: "tech-tensorflow", kind: "alternative", strength: 0.9 },

  { from: "tech-spring-boot", to: "tech-java", kind: "builds_on", strength: 0.95 },
  { from: "tech-kotlin", to: "tech-java", kind: "alternative", strength: 0.85 },
  { from: "tech-rails", to: "tech-ruby", kind: "builds_on", strength: 0.95 },
  { from: "tech-phoenix", to: "tech-elixir", kind: "builds_on", strength: 0.95 },

  { from: "tech-graphql", to: "tech-grpc", kind: "alternative", strength: 0.6 },
  { from: "tech-grpc", to: "tech-go", kind: "complements", strength: 0.7 },
  { from: "tech-graphql", to: "tech-nodejs", kind: "complements", strength: 0.65 },

  { from: "tech-redis", to: "tech-postgresql", kind: "complements", strength: 0.8 },
  { from: "tech-mongodb", to: "tech-postgresql", kind: "alternative", strength: 0.75 },
  { from: "tech-neo4j", to: "tech-postgresql", kind: "alternative", strength: 0.6 },
  { from: "tech-clickhouse", to: "tech-postgresql", kind: "alternative", strength: 0.6 },
  { from: "tech-elasticsearch", to: "tech-postgresql", kind: "complements", strength: 0.65 },
  { from: "tech-clickhouse", to: "tech-kafka", kind: "complements", strength: 0.8 },
  { from: "tech-elasticsearch", to: "tech-clickhouse", kind: "alternative", strength: 0.55 },

  { from: "tech-kubernetes", to: "tech-docker", kind: "builds_on", strength: 0.9 },
  { from: "tech-terraform", to: "tech-kubernetes", kind: "complements", strength: 0.8 },
  { from: "tech-terraform", to: "tech-aws", kind: "complements", strength: 0.85 },
  { from: "tech-kubernetes", to: "tech-aws", kind: "complements", strength: 0.7 },
  { from: "tech-kafka", to: "tech-kubernetes", kind: "complements", strength: 0.6 },
  { from: "tech-go", to: "tech-kubernetes", kind: "complements", strength: 0.7 },
  { from: "tech-rust", to: "tech-go", kind: "alternative", strength: 0.6 },
  { from: "tech-swift", to: "tech-kotlin", kind: "alternative", strength: 0.7 },
];
