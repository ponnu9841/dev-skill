import { getGraphOverview } from "@/features/graph/server/get-graph-overview";
import { handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(): Promise<Response> {
  try {
    return ok(await getGraphOverview());
  } catch (error) {
    return handleRouteError(error);
  }
}
