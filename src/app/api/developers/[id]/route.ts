import type { NextRequest } from "next/server";

import { getDeveloperDetail } from "@/features/developers/server/get-developer-detail";
import { fail, handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/developers/[id]">,
): Promise<Response> {
  const { id } = await ctx.params;

  if (!id) return fail("BAD_REQUEST", "A developer id is required.");

  try {
    const detail = await getDeveloperDetail(id);
    if (!detail) return fail("NOT_FOUND", "We could not find that developer.");
    return ok(detail);
  } catch (error) {
    return handleRouteError(error);
  }
}
