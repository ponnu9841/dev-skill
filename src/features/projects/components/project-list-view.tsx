"use client";

import { FolderGit2 } from "lucide-react";
import { useCallback, useEffect } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectCard } from "@/features/projects/components/project-card";
import {
  selectProjectDomains,
  selectProjectListDomain,
  selectProjectListQuery,
  selectProjects,
  selectProjectsError,
  selectProjectsStatus,
} from "@/store/features/projects/project-selectors";
import {
  listDomainChanged,
  listQueryChanged,
} from "@/store/features/projects/project-slice";
import {
  fetchProjectDomains,
  fetchProjects,
} from "@/store/features/projects/project-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function ProjectListView() {
  const dispatch = useAppDispatch();

  const projects = useAppSelector(selectProjects);
  const status = useAppSelector(selectProjectsStatus);
  const error = useAppSelector(selectProjectsError);
  const query = useAppSelector(selectProjectListQuery);
  const domainId = useAppSelector(selectProjectListDomain);
  const domains = useAppSelector(selectProjectDomains);

  // Domains drive the filter chips and are independent of the current filters.
  useEffect(() => {
    dispatch(fetchProjectDomains());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProjects({ q: query, domainId }));
  }, [dispatch, query, domainId]);

  const handleSearch = useCallback(
    (value: string) => dispatch(listQueryChanged(value)),
    [dispatch],
  );

  const retry = useCallback(
    () => void dispatch(fetchProjects({ q: query, domainId })),
    [dispatch, query, domainId],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            label="Search projects"
            placeholder="Search by name or description…"
            initialValue={query}
            onSearch={handleSearch}
          />
          {status === "succeeded" ? (
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {projects.length} project{projects.length === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>

        {domains.length > 0 ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by domain">
            <Button
              variant={domainId === null ? "secondary" : "outline"}
              size="sm"
              aria-pressed={domainId === null}
              onClick={() => dispatch(listDomainChanged(null))}
            >
              All domains
            </Button>
            {domains.map((domain) => (
              <Button
                key={domain.id}
                variant={domainId === domain.id ? "secondary" : "outline"}
                size="sm"
                aria-pressed={domainId === domain.id}
                onClick={() =>
                  dispatch(listDomainChanged(domainId === domain.id ? null : domain.id))
                }
              >
                {domain.name}
                <span className="text-muted-foreground tabular-nums">
                  {domain.projectCount}
                </span>
              </Button>
            ))}
          </div>
        ) : null}
      </div>

      <h2 className="sr-only">Project results</h2>

      <AsyncBoundary
        status={status}
        error={error}
        isEmpty={projects.length === 0}
        onRetry={retry}
        loading={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-52 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={
          <EmptyState
            icon={FolderGit2}
            title="No projects match those filters"
            description="Try a different search term, or clear the domain filter."
          />
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </AsyncBoundary>
    </div>
  );
}
