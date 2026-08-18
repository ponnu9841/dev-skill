import type { Metadata } from "next";

import { TechnologyDetailView } from "@/features/technologies/components/technology-detail-view";
import { getTechnologyName } from "@/features/technologies/server/get-technology-detail";

export async function generateMetadata(
  props: PageProps<"/technologies/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  try {
    const technology = await getTechnologyName(id);
    if (!technology) return { title: "Technology not found" };
    return { title: technology.name, description: technology.description };
  } catch {
    return { title: "Technology" };
  }
}

export default async function TechnologyDetailPage(
  props: PageProps<"/technologies/[id]">,
) {
  const { id } = await props.params;
  return <TechnologyDetailView technologyId={id} />;
}
