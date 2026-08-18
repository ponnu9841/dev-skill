import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { TechnologyListView } from "@/features/technologies/components/technology-list-view";

export const metadata: Metadata = {
  title: "Technologies",
  description:
    "Every technology in the graph, ranked by how many developers have adopted it.",
};

export default function TechnologiesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Technologies"
        description="The tools and languages in the graph, who knows them, and which projects ship with them."
      />
      <TechnologyListView />
    </div>
  );
}
