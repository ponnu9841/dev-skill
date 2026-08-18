import type { NextRequest } from "next/server";

import { getTechnologyDetail } from "@/features/technologies/server/get-technology-detail";
import { fail, handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/technologies/[id]">,
): Promise<Response> {
  const { id } = await ctx.params;
  if (!id) return fail("BAD_REQUEST", "A technology id is required.");

  try {
    const detail = await getTechnologyDetail(id);
    if (!detail) return fail("NOT_FOUND", "We could not find that technology.");
    return ok(detail);
  } catch (error) {
    return handleRouteError(error);
  }
}
