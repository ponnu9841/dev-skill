"use client";

import { Share2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { EmptyState } from "@/components/shared/empty-state";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GraphFocusPicker } from "@/features/graph/components/graph-focus-picker";
import { GraphLegend } from "@/features/graph/components/graph-legend";
import { GraphNodeInspector } from "@/features/graph/components/graph-node-inspector";
import {
  selectDepth,
  selectFocusId,
  selectGraphLinks,
  selectGraphNodes,
  selectNeighborhood,
  selectNeighborhoodError,
  selectNeighborhoodStatus,
  selectNodeCountsByLabel,
  selectSelectedNode,
  selectSelectedNodeId,
} from "@/store/features/graph/graph-selectors";
import {
  depthChanged,
  focusChanged,
  nodeSelected,
} from "@/store/features/graph/graph-slice";
import { fetchNeighborhood } from "@/store/features/graph/graph-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

/**
 * The canvas measures and lays out in the browser, so it is excluded from the
 * server render rather than being rendered twice with different results.
 */
const GraphCanvas = dynamic(
  () => import("@/features/graph/components/graph-canvas"),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[380px] w-full rounded-xl sm:h-[480px] lg:h-[560px]" />,
  },
);

const DEPTHS = [1, 2, 3] as const;

export function GraphExplorer({ initialFocusId }: { initialFocusId?: string }) {
  const dispatch = useAppDispatch();

  const focusId = useAppSelector(selectFocusId);
  const depth = useAppSelector(selectDepth);
  const neighborhood = useAppSelector(selectNeighborhood);
  const status = useAppSelector(selectNeighborhoodStatus);
  const error = useAppSelector(selectNeighborhoodError);
  const nodes = useAppSelector(selectGraphNodes);
  const links = useAppSelector(selectGraphLinks);
  const counts = useAppSelector(selectNodeCountsByLabel);
  const selectedNode = useAppSelector(selectSelectedNode);
  const selectedNodeId = useAppSelector(selectSelectedNodeId);

  // Seed the focus from the URL on first mount, if one was supplied.
  useEffect(() => {
    if (initialFocusId && !focusId) {
      dispatch(focusChanged(initialFocusId));
    }
  }, [dispatch, initialFocusId, focusId]);

  useEffect(() => {
    if (!focusId) return;
    dispatch(fetchNeighborhood({ nodeId: focusId, depth }));
  }, [dispatch, focusId, depth]);

  const handleRefocus = useCallback(
    (id: string) => dispatch(focusChanged(id)),
    [dispatch],
  );

  const handleSelect = useCallback(
    (id: string | null) => dispatch(nodeSelected(id)),
    [dispatch],
  );

  const retry = useCallback(() => {
    if (focusId) dispatch(fetchNeighborhood({ nodeId: focusId, depth }));
  }, [dispatch, focusId, depth]);

  return (
    <div className="space-y-6">
      <GraphFocusPicker focusId={focusId} onPick={handleRefocus} />

      {!focusId ? (
        <EmptyState
          icon={Share2}
          title="Pick a starting point"
          description="Choose any node above to anchor the traversal, then expand outward by increasing the depth."
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Traversal depth</span>
              <div className="flex gap-1" role="group" aria-label="Traversal depth">
                {DEPTHS.map((value) => (
                  <Button
                    key={value}
                    variant={depth === value ? "secondary" : "outline"}
                    size="sm"
                    aria-pressed={depth === value}
                    onClick={() => dispatch(depthChanged(value))}
                  >
                    {value}
                  </Button>
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                hop{depth === 1 ? "" : "s"}
              </span>
            </div>

            <GraphLegend counts={counts} />
          </div>

          {neighborhood?.truncated ? (
            <Alert>
              <AlertDescription>
                This neighborhood is larger than the display limit and has been
                truncated. Reduce the depth to see a complete picture.
              </AlertDescription>
            </Alert>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <AsyncBoundary
              status={status}
              error={error}
              onRetry={retry}
              loading={<Skeleton className="h-[380px] w-full rounded-xl sm:h-[480px] lg:h-[560px]" />}
            >
              {nodes.length > 0 ? (
                <GraphCanvas
                  // Remounting on focus/depth change resets pan and zoom.
                  key={`${focusId}-${depth}`}
                  nodes={nodes}
                  links={links}
                  focusId={focusId}
                  selectedNodeId={selectedNodeId}
                  onSelect={handleSelect}
                  onRefocus={handleRefocus}
                />
              ) : null}
            </AsyncBoundary>

            <GraphNodeInspector
              node={selectedNode}
              nodes={nodes}
              links={links}
              isFocus={selectedNode?.id === focusId}
              onRefocus={handleRefocus}
            />
          </div>

          {status === "succeeded" ? (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {nodes.length} node{nodes.length === 1 ? "" : "s"} and {links.length}{" "}
              relationship{links.length === 1 ? "" : "s"} within {depth} hop
              {depth === 1 ? "" : "s"}.
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
