import type { Metadata } from "next";

import { ProjectDetailView } from "@/features/projects/components/project-detail-view";
import { getProjectName } from "@/features/projects/server/get-project-detail";

export async function generateMetadata(
  props: PageProps<"/projects/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  try {
    const project = await getProjectName(id);
    if (!project) return { title: "Project not found" };
    return { title: project.name, description: project.description };
  } catch {
    return { title: "Project" };
  }
}

export default async function ProjectDetailPage(
  props: PageProps<"/projects/[id]">,
) {
  const { id } = await props.params;
  return <ProjectDetailView projectId={id} />;
}
