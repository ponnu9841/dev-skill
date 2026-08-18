"use client";

import { useCallback, useEffect } from "react";

import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import {
  selectGraphSearchResults,
  selectGraphSearchStatus,
} from "@/features/graph/redux/graph-selectors";
import { searchGraphNodes } from "@/features/graph/redux/graph-thunks";
import { nodeStyle } from "@/features/graph/utils/graph-theme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { cn } from "@/lib/utils";

/**
 * Starting-point chooser. With an empty query the search returns the most
 * connected nodes, so the same endpoint serves both suggestions and search.
 */
export function GraphFocusPicker({
  focusId,
  onPick,
}: {
  focusId: string | null;
  onPick: (id: string) => void;
}) {
  const dispatch = useAppDispatch();
  const results = useAppSelector(selectGraphSearchResults);
  const status = useAppSelector(selectGraphSearchStatus);

  useEffect(() => {
    dispatch(searchGraphNodes(""));
  }, [dispatch]);

  const handleSearch = useCallback(
    (value: string) => void dispatch(searchGraphNodes(value)),
    [dispatch],
  );

  return (
    <div className="space-y-3">
      <SearchInput
        label="Search for a starting node"
        placeholder="Search any developer, technology or project…"
        onSearch={handleSearch}
      />

      {status === "succeeded" && results.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No nodes matched that search.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {results.map((result) => {
            const style = nodeStyle(result.label);
            const isActive = result.id === focusId;
            return (
              <li key={result.id}>
                <Button
                  variant={isActive ? "secondary" : "outline"}
                  size="sm"
                  aria-pressed={isActive}
                  onClick={() => onPick(result.id)}
                >
                  <span
                    className={cn("size-2 rounded-full", style.swatch)}
                    aria-hidden="true"
                  />
                  {result.name}
                  <span className="text-muted-foreground tabular-nums">
                    {result.degree}
                  </span>
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
