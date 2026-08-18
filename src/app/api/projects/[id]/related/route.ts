import type { NextRequest } from "next/server";

import { getRelatedProjects } from "@/features/projects/server/get-related-projects";
import { fail, handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/projects/[id]/related">,
): Promise<Response> {
  const { id } = await ctx.params;
  if (!id) return fail("BAD_REQUEST", "A project id is required.");

  const rawLimit = request.nextUrl.searchParams.get("limit");
  if (rawLimit !== null && !/^\d+$/.test(rawLimit)) {
    return fail("BAD_REQUEST", "The `limit` parameter must be a whole number.");
  }

  try {
    return ok(await getRelatedProjects(id, rawLimit ? Number(rawLimit) : undefined));
  } catch (error) {
    return handleRouteError(error);
  }
}
