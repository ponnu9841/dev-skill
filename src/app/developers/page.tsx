import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { DeveloperListView } from "@/features/developers/components/developer-list-view";

export const metadata: Metadata = {
  title: "Developers",
  description:
    "Browse every developer in the graph, with their skills, projects and collaborators.",
};

export default function DevelopersPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Developers"
        description="Every person in the graph, with the technologies they know and the projects they have shipped."
      />
      <DeveloperListView />
    </div>
  );
}
