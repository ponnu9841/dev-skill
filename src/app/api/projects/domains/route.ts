import { getProjectDomains } from "@/features/projects/server/get-projects";
import { handleRouteError, ok } from "@/lib/http/api-response";

export async function GET(): Promise<Response> {
  try {
    return ok(await getProjectDomains());
  } catch (error) {
    return handleRouteError(error);
  }
}
