import type { NextRequest } from "next/server";

import { getNeighborhood } from "@/features/graph/server/get-neighborhood";
import { fail, handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(request: NextRequest): Promise<Response> {
  const params = request.nextUrl.searchParams;
  const nodeId = params.get("nodeId");
  const rawDepth = params.get("depth");

  if (!nodeId) {
    return fail("BAD_REQUEST", "A `nodeId` is required to build a neighborhood.");
  }
  if (rawDepth !== null && !/^\d+$/.test(rawDepth)) {
    return fail("BAD_REQUEST", "The `depth` parameter must be a whole number.");
  }

  try {
    // Depth is clamped server-side rather than trusted: an unbounded traversal
    // will exceed CognoDB's query deadline.
    const neighborhood = await getNeighborhood(nodeId, rawDepth ? Number(rawDepth) : 1);
    if (!neighborhood) return fail("NOT_FOUND", "We could not find that node.");
    return ok(neighborhood);
  } catch (error) {
    return handleRouteError(error);
  }
}
