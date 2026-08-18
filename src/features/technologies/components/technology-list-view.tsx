"use client";

import { Boxes } from "lucide-react";
import { useCallback, useEffect } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TechnologyCard } from "@/features/technologies/components/technology-card";
import {
  selectTechnologies,
  selectTechnologiesError,
  selectTechnologiesStatus,
  selectTechnologyListCategory,
  selectTechnologyListQuery,
} from "@/features/technologies/redux/technology-selectors";
import {
  listCategoryChanged,
  listQueryChanged,
} from "@/features/technologies/redux/technology-slice";
import { fetchTechnologies } from "@/features/technologies/redux/technology-thunks";
import { TECHNOLOGY_CATEGORIES } from "@/features/technologies/types/technology-types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { cn } from "@/lib/utils";

export function TechnologyListView() {
  const dispatch = useAppDispatch();

  const technologies = useAppSelector(selectTechnologies);
  const status = useAppSelector(selectTechnologiesStatus);
  const error = useAppSelector(selectTechnologiesError);
  const query = useAppSelector(selectTechnologyListQuery);
  const category = useAppSelector(selectTechnologyListCategory);

  useEffect(() => {
    dispatch(fetchTechnologies({ q: query, category }));
  }, [dispatch, query, category]);

  const handleSearch = useCallback(
    (value: string) => dispatch(listQueryChanged(value)),
    [dispatch],
  );

  const retry = useCallback(
    () => void dispatch(fetchTechnologies({ q: query, category })),
    [dispatch, query, category],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            label="Search technologies"
            placeholder="Search by name or description…"
            initialValue={query}
            onSearch={handleSearch}
          />
          {status === "succeeded" ? (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {technologies.length} technolog
              {technologies.length === 1 ? "y" : "ies"}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <Button
            variant={category === null ? "secondary" : "outline"}
            size="sm"
            aria-pressed={category === null}
            onClick={() => dispatch(listCategoryChanged(null))}
          >
            All
          </Button>
          {TECHNOLOGY_CATEGORIES.map((item) => (
            <Button
              key={item.id}
              variant={category === item.id ? "secondary" : "outline"}
              size="sm"
              aria-pressed={category === item.id}
              onClick={() =>
                dispatch(listCategoryChanged(category === item.id ? null : item.id))
              }
              className={cn(category === item.id && "font-medium")}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      <h2 className="sr-only">Technology results</h2>

      <AsyncBoundary
        status={status}
        error={error}
        isEmpty={technologies.length === 0}
        onRetry={retry}
        loading={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-40 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={
          <EmptyState
            icon={Boxes}
            title="No technologies match those filters"
            description="Try a different search term, or clear the category filter."
          />
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {technologies.map((technology) => (
            <TechnologyCard key={technology.id} technology={technology} />
          ))}
        </div>
      </AsyncBoundary>
    </div>
  );
}
