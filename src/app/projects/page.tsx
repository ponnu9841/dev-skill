import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { ProjectListView } from "@/features/projects/components/project-list-view";

export const metadata: Metadata = {
  title: "Projects",
  description: "Every project in the graph, its stack, its team and its domain.",
};

export default function ProjectsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Projects"
        description="What the network has built — each project's stack, the people behind it, and the domain it belongs to."
      />
      <ProjectListView />
    </div>
  );
}
