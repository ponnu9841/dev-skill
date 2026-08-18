"use client";

import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";

import { SkipLink } from "@/components/shared/skip-link";
import { Button } from "@/components/ui/button";
import type { GraphLink, GraphNode } from "@/features/graph/types/graph-types";
import { nodeStyle } from "@/features/graph/utils/graph-theme";
import { cn } from "@/lib/utils";

interface PositionedNode extends SimulationNodeDatum, GraphNode {
  x: number;
  y: number;
}

type SimLink = SimulationLinkDatum<PositionedNode>;

const WIDTH = 900;
const HEIGHT = 560;

interface GraphCanvasProps {
  nodes: GraphNode[];
  links: GraphLink[];
  focusId: string | null;
  selectedNodeId: string | null;
  onSelect: (id: string | null) => void;
  onRefocus: (id: string) => void;
}

/**
 * Force-directed layout rendered as SVG.
 *
 * Pan/zoom state is deliberately local and uncontrolled: the parent resets it by
 * remounting this component with a new `key` when the focus or depth changes,
 * rather than this component reaching for an effect to reset its own state.
 *
 * The simulation is run to completion synchronously rather than animated on a
 * tick handler: re-rendering React 300 times per layout is the expensive part,
 * and a settled layout is what the reader actually wants to look at.
 */
function useLayout(nodes: GraphNode[], links: GraphLink[], focusId: string | null) {
  return useMemo(() => {
    if (nodes.length === 0) return { nodes: [] as PositionedNode[], links: [] as SimLink[] };

    const simNodes: PositionedNode[] = nodes.map((node) => ({
      ...node,
      x: WIDTH / 2,
      y: HEIGHT / 2,
    }));

    const byId = new Map(simNodes.map((node) => [node.id, node]));

    // Drop any edge whose endpoints are not both in the returned node set.
    const simLinks: SimLink[] = links
      .filter((link) => byId.has(link.source) && byId.has(link.target))
      .map((link) => ({
        source: byId.get(link.source)!,
        target: byId.get(link.target)!,
      }));

    const focus = focusId ? byId.get(focusId) : undefined;
    if (focus) {
      // Pin the anchor to the centre so the layout reads outward from it.
      focus.fx = WIDTH / 2;
      focus.fy = HEIGHT / 2;
    }

    const simulation: Simulation<PositionedNode, SimLink> = forceSimulation(simNodes)
      .force(
        "link",
        forceLink<PositionedNode, SimLink>(simLinks)
          .id((node) => node.id)
          .distance(70)
          .strength(0.35),
      )
      .force("charge", forceManyBody().strength(-420))
      .force("center", forceCenter(WIDTH / 2, HEIGHT / 2))
      .force("collide", forceCollide(30))
      .stop();

    simulation.tick(320);

    /*
     * Fit the settled layout to the viewBox instead of clamping it.
     *
     * Force tuning alone cannot keep every neighborhood well framed: a densely
     * linked one collapses toward the centre because link forces overwhelm
     * repulsion, while a sparse one drifts to the edges. Rescaling the final
     * bounding box to fill the frame makes framing independent of density.
     */
    const xs = simNodes.map((node) => node.x);
    const ys = simNodes.map((node) => node.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const margin = 64;
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    // Capped so a two-node neighborhood is not blown up to absurd proportions.
    const fit = Math.min(
      (WIDTH - margin * 2) / spanX,
      (HEIGHT - margin * 2) / spanY,
      2.4,
    );

    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    for (const node of simNodes) {
      node.x = WIDTH / 2 + (node.x - cx) * fit;
      node.y = HEIGHT / 2 + (node.y - cy) * fit;
    }

    return { nodes: simNodes, links: simLinks };
  }, [nodes, links, focusId]);
}

export default function GraphCanvas({
  nodes,
  links,
  focusId,
  selectedNodeId,
  onSelect,
  onRefocus,
}: GraphCanvasProps) {
  const layout = useLayout(nodes, links, focusId);

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const panState = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const reset = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const neighbourIds = useMemo(() => {
    if (!selectedNodeId) return null;
    const ids = new Set<string>([selectedNodeId]);
    for (const link of links) {
      if (link.source === selectedNodeId) ids.add(link.target);
      if (link.target === selectedNodeId) ids.add(link.source);
    }
    return ids;
  }, [links, selectedNodeId]);

  return (
    <div className="relative overflow-hidden rounded-xl border bg-muted/20">
      <SkipLink href="#graph-end" className="focus:top-3 focus:left-3">
        Skip the graph nodes
      </SkipLink>

      <div className="absolute top-3 right-3 z-10 flex gap-1">
        <Button
          variant="outline"
          size="icon"
          className="size-8 bg-background"
          aria-label="Zoom in"
          onClick={() => setScale((s) => Math.min(3, s * 1.25))}
        >
          <Plus className="size-3.5" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-8 bg-background"
          aria-label="Zoom out"
          onClick={() => setScale((s) => Math.max(0.4, s / 1.25))}
        >
          <Minus className="size-3.5" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-8 bg-background"
          aria-label="Reset view"
          onClick={reset}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
        </Button>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-[380px] w-full touch-none select-none sm:h-[480px] lg:h-[560px]"
        role="img"
        aria-label={`Graph neighborhood with ${nodes.length} nodes and ${links.length} relationships`}
        onPointerDown={(event) => {
          panState.current = {
            x: event.clientX,
            y: event.clientY,
            ox: offset.x,
            oy: offset.y,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const pan = panState.current;
          if (!pan) return;
          setOffset({
            x: pan.ox + (event.clientX - pan.x),
            y: pan.oy + (event.clientY - pan.y),
          });
        }}
        onPointerUp={() => {
          panState.current = null;
        }}
        onPointerLeave={() => {
          panState.current = null;
        }}
      >
        <g transform={`translate(${offset.x} ${offset.y}) scale(${scale})`}>
          <g>
            {layout.links.map((link, index) => {
              const source = link.source as PositionedNode;
              const target = link.target as PositionedNode;
              const dimmed =
                neighbourIds !== null &&
                !(neighbourIds.has(source.id) && neighbourIds.has(target.id));

              return (
                <line
                  key={`${source.id}-${target.id}-${index}`}
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  className={cn(
                    "stroke-muted-foreground transition-opacity",
                    dimmed ? "opacity-10" : "opacity-30",
                  )}
                  strokeWidth={1.5}
                />
              );
            })}
          </g>

          <g>
            {layout.nodes.map((node) => {
              const style = nodeStyle(node.label);
              const isFocus = node.id === focusId;
              const isSelected = node.id === selectedNodeId;
              const dimmed = neighbourIds !== null && !neighbourIds.has(node.id);

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x} ${node.y})`}
                  className={cn(
                    // Nodes are keyboard-reachable, so they need a visible focus
                    // indicator — the default outline is kept, not suppressed.
                    "cursor-pointer transition-opacity",
                    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground",
                    dimmed && "opacity-25",
                  )}
                  tabIndex={0}
                  role="button"
                  aria-label={`${node.label}: ${node.name}`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => onSelect(isSelected ? null : node.id)}
                  onDoubleClick={() => onRefocus(node.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect(isSelected ? null : node.id);
                    }
                  }}
                >
                  <circle
                    r={style.radius + (isFocus ? 5 : 0)}
                    className={cn(
                      style.fill,
                      style.stroke,
                      isSelected || isFocus ? "stroke-2" : "stroke-1",
                    )}
                  />
                  {isFocus ? (
                    <circle
                      r={style.radius + 10}
                      className={cn(style.stroke, "fill-none opacity-40")}
                      strokeDasharray="3 3"
                    />
                  ) : null}
                  {/*
                    * Labels are sized in viewBox units, so on a narrow screen the
                    * whole 900-unit canvas scales to roughly a third and 10px text
                    * lands near 4px. Rather than inflating them until they overlap,
                    * only the focus node keeps its label on small screens — the
                    * rest are reachable by tapping through to the inspector.
                    */}
                  <text
                    y={style.radius + 14}
                    textAnchor="middle"
                    className={cn(
                      "pointer-events-none fill-foreground text-[10px]",
                      !isFocus && "max-sm:hidden",
                      isFocus && "max-sm:text-[20px] max-sm:font-medium",
                    )}
                  >
                    {node.name.length > 22 ? `${node.name.slice(0, 21)}…` : node.name}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      <p
        id="graph-end"
        tabIndex={-1}
        className="border-t bg-background/60 px-3 py-2 text-xs text-muted-foreground focus:outline-none"
      >
        Click a node to inspect it · double-click to re-centre the traversal · drag to
        pan
      </p>
    </div>
  );
}
