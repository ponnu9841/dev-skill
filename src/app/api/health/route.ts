import { runReadOne } from "@/lib/db/read";
import { verifyConnection } from "@/lib/db/neo4j";
import { handleRouteError, ok } from "@/lib/http/api-response";

interface HealthPayload {
  status: "ok";
  nodeCount: number;
  relationshipCount: number;
}

const COUNTS = `
  MATCH (n)
  WITH count(n) AS nodeCount
  OPTIONAL MATCH ()-[r]->()
  RETURN nodeCount, count(r) AS relationshipCount
`;

export async function GET(): Promise<Response> {
  try {
    await verifyConnection();

    const counts = await runReadOne(COUNTS, {}, (row) => ({
      nodeCount: Number(row.nodeCount ?? 0),
      relationshipCount: Number(row.relationshipCount ?? 0),
    }));

    return ok<HealthPayload>({
      status: "ok",
      nodeCount: counts?.nodeCount ?? 0,
      relationshipCount: counts?.relationshipCount ?? 0,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
