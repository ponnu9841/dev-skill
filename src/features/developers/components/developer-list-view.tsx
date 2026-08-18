"use client";

import { Users } from "lucide-react";
import { useCallback, useEffect } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { DeveloperCard } from "@/features/developers/components/developer-card";
import {
  selectDeveloperListQuery,
  selectDevelopers,
  selectDevelopersError,
  selectDevelopersStatus,
} from "@/features/developers/redux/developer-selectors";
import { listQueryChanged } from "@/features/developers/redux/developer-slice";
import { fetchDevelopers } from "@/features/developers/redux/developer-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

function DeveloperCardSkeleton() {
  return (
    <div className="space-y-4 rounded-xl border p-6">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

export function DeveloperListView() {
  const dispatch = useAppDispatch();

  const developers = useAppSelector(selectDevelopers);
  const status = useAppSelector(selectDevelopersStatus);
  const error = useAppSelector(selectDevelopersError);
  const query = useAppSelector(selectDeveloperListQuery);

  // Refetch whenever the committed search term changes.
  useEffect(() => {
    dispatch(fetchDevelopers({ q: query }));
  }, [dispatch, query]);

  const handleSearch = useCallback(
    (value: string) => {
      dispatch(listQueryChanged(value));
    },
    [dispatch],
  );

  const retry = useCallback(() => {
    dispatch(fetchDevelopers({ q: query }));
  }, [dispatch, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          label="Search developers"
          placeholder="Search by name, title or location…"
          initialValue={query}
          onSearch={handleSearch}
        />
        {status === "succeeded" ? (
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {developers.length} developer{developers.length === 1 ? "" : "s"}
            {query ? ` matching “${query}”` : ""}
          </p>
        ) : null}
      </div>

      <h2 className="sr-only">Developer results</h2>

      <AsyncBoundary
        status={status}
        error={error}
        isEmpty={developers.length === 0}
        onRetry={retry}
        loading={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <DeveloperCardSkeleton key={index} />
            ))}
          </div>
        }
        empty={
          <EmptyState
            icon={Users}
            title={query ? "No developers match that search" : "No developers yet"}
            description={
              query
                ? `Nothing matched “${query}”. Try a different name, job title or location.`
                : "Run `yarn seed` to load the dataset into CognoDB."
            }
          />
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {developers.map((developer) => (
            <DeveloperCard key={developer.id} developer={developer} />
          ))}
        </div>
      </AsyncBoundary>
    </div>
  );
}
