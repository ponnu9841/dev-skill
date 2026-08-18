import type { NextRequest } from "next/server";

import { getProjects } from "@/features/projects/server/get-projects";
import { fail, handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(request: NextRequest): Promise<Response> {
  const params = request.nextUrl.searchParams;
  const rawLimit = params.get("limit");

  if (rawLimit !== null && !/^\d+$/.test(rawLimit)) {
    return fail("BAD_REQUEST", "The `limit` parameter must be a whole number.");
  }

  try {
    return ok(
      await getProjects({
        q: params.get("q") ?? "",
        domainId: params.get("domain"),
        limit: rawLimit ? Number(rawLimit) : undefined,
      }),
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
