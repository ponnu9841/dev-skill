import type { TechnologySeed } from "@/scripts/seed/types";

export const technologies: TechnologySeed[] = [
  // Languages
  { id: "tech-typescript", name: "TypeScript", category: "language", description: "Typed superset of JavaScript that compiles to plain JavaScript." },
  { id: "tech-javascript", name: "JavaScript", category: "language", description: "The language of the web, running in browsers and on servers." },
  { id: "tech-python", name: "Python", category: "language", description: "General-purpose language popular for data, ML and backend work." },
  { id: "tech-go", name: "Go", category: "language", description: "Statically typed language built for concurrent network services." },
  { id: "tech-rust", name: "Rust", category: "language", description: "Systems language offering memory safety without a garbage collector." },
  { id: "tech-java", name: "Java", category: "language", description: "JVM language widely used for large-scale enterprise services." },
  { id: "tech-kotlin", name: "Kotlin", category: "language", description: "Modern JVM language and the default choice for Android." },
  { id: "tech-swift", name: "Swift", category: "language", description: "Apple's language for iOS, iPadOS and macOS applications." },
  { id: "tech-ruby", name: "Ruby", category: "language", description: "Dynamic language known for developer ergonomics and Rails." },
  { id: "tech-elixir", name: "Elixir", category: "language", description: "Functional language on the BEAM VM built for fault tolerance." },

  // Frontend
  { id: "tech-react", name: "React", category: "frontend", description: "Component-based library for building user interfaces." },
  { id: "tech-nextjs", name: "Next.js", category: "frontend", description: "React framework with server rendering and file-based routing." },
  { id: "tech-vue", name: "Vue", category: "frontend", description: "Progressive framework for building web interfaces." },
  { id: "tech-svelte", name: "Svelte", category: "frontend", description: "Compiler-first UI framework with no virtual DOM." },
  { id: "tech-tailwind", name: "Tailwind CSS", category: "frontend", description: "Utility-first CSS framework for rapid interface work." },
  { id: "tech-redux", name: "Redux", category: "frontend", description: "Predictable state container for JavaScript applications." },

  // Backend
  { id: "tech-nodejs", name: "Node.js", category: "backend", description: "JavaScript runtime for building server-side applications." },
  { id: "tech-django", name: "Django", category: "backend", description: "Batteries-included Python web framework." },
  { id: "tech-fastapi", name: "FastAPI", category: "backend", description: "High-performance Python framework for typed HTTP APIs." },
  { id: "tech-spring-boot", name: "Spring Boot", category: "backend", description: "Opinionated Java framework for production services." },
  { id: "tech-rails", name: "Ruby on Rails", category: "backend", description: "Convention-over-configuration web framework for Ruby." },
  { id: "tech-phoenix", name: "Phoenix", category: "backend", description: "Elixir web framework with first-class real-time channels." },
  { id: "tech-graphql", name: "GraphQL", category: "backend", description: "Query language letting clients request exactly the data they need." },
  { id: "tech-grpc", name: "gRPC", category: "backend", description: "Contract-first RPC framework built on HTTP/2 and protobuf." },

  // Databases
  { id: "tech-postgresql", name: "PostgreSQL", category: "database", description: "Relational database known for correctness and extensibility." },
  { id: "tech-mongodb", name: "MongoDB", category: "database", description: "Document database for flexible, schema-light data." },
  { id: "tech-redis", name: "Redis", category: "database", description: "In-memory data store used for caching, queues and locks." },
  { id: "tech-neo4j", name: "Neo4j", category: "database", description: "Property-graph database queried with Cypher." },
  { id: "tech-elasticsearch", name: "Elasticsearch", category: "database", description: "Distributed search and analytics engine." },
  { id: "tech-clickhouse", name: "ClickHouse", category: "database", description: "Columnar database for real-time analytical queries." },

  // Infrastructure
  { id: "tech-docker", name: "Docker", category: "infrastructure", description: "Container tooling for packaging and running applications." },
  { id: "tech-kubernetes", name: "Kubernetes", category: "infrastructure", description: "Orchestrator for deploying and scaling containers." },
  { id: "tech-terraform", name: "Terraform", category: "infrastructure", description: "Declarative infrastructure-as-code provisioning tool." },
  { id: "tech-aws", name: "AWS", category: "infrastructure", description: "Cloud platform providing compute, storage and managed services." },
  { id: "tech-kafka", name: "Apache Kafka", category: "infrastructure", description: "Distributed log for high-throughput event streaming." },

  // Machine learning
  { id: "tech-pytorch", name: "PyTorch", category: "machine-learning", description: "Deep learning framework favoured for research and production." },
  { id: "tech-tensorflow", name: "TensorFlow", category: "machine-learning", description: "End-to-end platform for building machine learning models." },
];
