import type { NextRequest } from "next/server";

import { getDevelopers } from "@/features/developers/server/get-developers";
import { fail, handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(request: NextRequest): Promise<Response> {
  const params = request.nextUrl.searchParams;

  const q = params.get("q") ?? "";
  const skillId = params.get("skill");
  const rawLimit = params.get("limit");

  if (rawLimit !== null && !/^\d+$/.test(rawLimit)) {
    return fail("BAD_REQUEST", "The `limit` parameter must be a whole number.");
  }

  try {
    const developers = await getDevelopers({
      q,
      skillId,
      limit: rawLimit ? Number(rawLimit) : undefined,
    });
    return ok(developers);
  } catch (error) {
    return handleRouteError(error);
  }
}
