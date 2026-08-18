import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";
import { GraphExplorer } from "@/features/graph/components/graph-explorer";

export const metadata: Metadata = {
  title: "Graph",
  description:
    "Explore the developer skill graph directly — pick a node and traverse outward.",
};

export default async function GraphPage(props: PageProps<"/graph">) {
  const { node } = await props.searchParams;
  const initialFocusId = typeof node === "string" ? node : undefined;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Graph explorer"
        description="Anchor on any node and walk outward. Every node here is a real row in CognoDB, and every line is a typed relationship."
      />
      <GraphExplorer initialFocusId={initialFocusId} />
    </div>
  );
}
