import type { NextRequest } from "next/server";

import { getSimilarDevelopers } from "@/features/developers/server/get-similar-developers";
import { fail, handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/developers/[id]/similar">,
): Promise<Response> {
  const { id } = await ctx.params;
  if (!id) return fail("BAD_REQUEST", "A developer id is required.");

  const rawLimit = request.nextUrl.searchParams.get("limit");
  if (rawLimit !== null && !/^\d+$/.test(rawLimit)) {
    return fail("BAD_REQUEST", "The `limit` parameter must be a whole number.");
  }

  try {
    return ok(await getSimilarDevelopers(id, rawLimit ? Number(rawLimit) : undefined));
  } catch (error) {
    return handleRouteError(error);
  }
}
