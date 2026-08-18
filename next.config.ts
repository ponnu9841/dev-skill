import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Neo4j driver relies on Node.js networking/TLS primitives. Opt it out of
  // Turbopack's Server Component bundling so it is loaded via native `require`.
  serverExternalPackages: ["neo4j-driver"],
};

export default nextConfig;
