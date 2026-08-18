"use client";

import { ArrowUpRight, MousePointerClick, Target } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { GraphLink, GraphNode } from "@/features/graph/types/graph-types";
import {
  nodeStyle,
  RELATIONSHIP_LABELS,
  ROUTE_BY_LABEL,
} from "@/features/graph/utils/graph-theme";
import { cn } from "@/lib/utils";

interface GraphNodeInspectorProps {
  node: GraphNode | null;
  nodes: GraphNode[];
  links: GraphLink[];
  isFocus: boolean;
  onRefocus: (id: string) => void;
}

export function GraphNodeInspector({
  node,
  nodes,
  links,
  isFocus,
  onRefocus,
}: GraphNodeInspectorProps) {
  if (!node) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Inspector</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={MousePointerClick}
            title="No node selected"
            description="Click any node in the graph to see how it connects to its neighbours."
          />
        </CardContent>
      </Card>
    );
  }

  const byId = new Map(nodes.map((n) => [n.id, n]));

  // Group this node's edges by relationship type, keeping direction in the label.
  const grouped = new Map<string, { node: GraphNode; outgoing: boolean }[]>();
  for (const link of links) {
    const isSource = link.source === node.id;
    const isTarget = link.target === node.id;
    if (!isSource && !isTarget) continue;

    const other = byId.get(isSource ? link.target : link.source);
    if (!other) continue;

    const existing = grouped.get(link.type) ?? [];
    existing.push({ node: other, outgoing: isSource });
    grouped.set(link.type, existing);
  }

  const style = nodeStyle(node.label);
  const route = ROUTE_BY_LABEL[node.label];
  const totalEdges = [...grouped.values()].reduce((sum, list) => sum + list.length, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <CardTitle className="flex items-center gap-2">
              <span
                className={cn("size-2.5 shrink-0 rounded-full", style.swatch)}
                aria-hidden="true"
              />
              <span className="truncate">{node.name}</span>
            </CardTitle>
            <CardDescription>
              {style.label}
              {node.detail ? ` · ${node.detail}` : ""}
            </CardDescription>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {route ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={`${route}/${node.id}`}>
                Open detail page
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          ) : null}
          {!isFocus ? (
            <Button variant="secondary" size="sm" onClick={() => onRefocus(node.id)}>
              <Target className="size-3.5" aria-hidden="true" />
              Centre here
            </Button>
          ) : null}
        </div>
      </CardHeader>

      <CardContent>
        {totalEdges === 0 ? (
          <p className="text-sm text-muted-foreground">
            This node has no visible connections at the current depth.
          </p>
        ) : (
          <div className="space-y-4">
            {[...grouped.entries()].map(([type, items]) => (
              <section key={type} className="space-y-2">
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {RELATIONSHIP_LABELS[type] ?? type}
                  <span className="ml-1.5 tabular-nums">{items.length}</span>
                </h3>
                <ul className="flex flex-wrap gap-1.5">
                  {items.slice(0, 12).map((item, index) => (
                    <li key={`${item.node.id}-${index}`}>
                      <Badge
                        variant="secondary"
                        className="cursor-pointer font-normal hover:bg-secondary/70"
                        onClick={() => onRefocus(item.node.id)}
                        title={`Centre the graph on ${item.node.name}`}
                      >
                        {!item.outgoing ? (
                          <span className="text-muted-foreground" aria-hidden="true">
                            ←
                          </span>
                        ) : null}
                        {item.node.name}
                      </Badge>
                    </li>
                  ))}
                  {items.length > 12 ? (
                    <li>
                      <Badge variant="outline" className="font-normal">
                        +{items.length - 12}
                      </Badge>
                    </li>
                  ) : null}
                </ul>
              </section>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
