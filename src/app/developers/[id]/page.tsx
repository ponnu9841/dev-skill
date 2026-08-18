import type { Metadata } from "next";

import { DeveloperDetailView } from "@/features/developers/components/developer-detail-view";
import { getDeveloperName } from "@/features/developers/server/get-developer-detail";

export async function generateMetadata(
  props: PageProps<"/developers/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;

  try {
    const developer = await getDeveloperName(id);
    if (!developer) return { title: "Developer not found" };
    return {
      title: developer.name,
      description: `${developer.name} — ${developer.title}. Skills, projects and collaborators in the developer skill graph.`,
    };
  } catch {
    // Metadata must never break the page; the view reports the failure itself.
    return { title: "Developer" };
  }
}

export default async function DeveloperDetailPage(
  props: PageProps<"/developers/[id]">,
) {
  const { id } = await props.params;

  return <DeveloperDetailView developerId={id} />;
}
