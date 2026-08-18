import type { NextRequest } from "next/server";

import { getProjectDetail } from "@/features/projects/server/get-project-detail";
import { fail, handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/projects/[id]">,
): Promise<Response> {
  const { id } = await ctx.params;
  if (!id) return fail("BAD_REQUEST", "A project id is required.");

  try {
    const detail = await getProjectDetail(id);
    if (!detail) return fail("NOT_FOUND", "We could not find that project.");
    return ok(detail);
  } catch (error) {
    return handleRouteError(error);
  }
}
