import { PageHeader } from "@/components/shared/page-header";
import { GraphOverviewPanel } from "@/features/graph/components/graph-overview-panel";

/**
 * Server Component. Renders the static page chrome and mounts the one client
 * component that owns the data fetch.
 */
export default function HomePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Developer Skill Graph"
        description="A graph-based view of how developers, the technologies they know and the projects they build are connected."
      />
      <GraphOverviewPanel />
    </div>
  );
}
