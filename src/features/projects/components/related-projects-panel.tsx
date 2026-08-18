"use client";

import { GitCompare } from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  selectRelatedProjects,
  selectRelatedProjectsError,
  selectRelatedProjectsStatus,
} from "@/features/projects/redux/project-selectors";
import { fetchRelatedProjects } from "@/features/projects/redux/project-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function RelatedProjectsPanel({ projectId }: { projectId: string }) {
  const dispatch = useAppDispatch();

  const related = useAppSelector(selectRelatedProjects);
  const status = useAppSelector(selectRelatedProjectsStatus);
  const error = useAppSelector(selectRelatedProjectsError);

  const retry = useCallback(
    () => void dispatch(fetchRelatedProjects(projectId)),
    [dispatch, projectId],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Related projects</CardTitle>
        <CardDescription>
          Found by walking Project → Technology ← Project for stack overlap, and
          Project ← Developer → Project for shared people.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncBoundary
          status={status}
          error={error}
          isEmpty={related.length === 0}
          onRetry={retry}
          loading={<LoadingState rows={3} label="Finding related projects" />}
          empty={
            <EmptyState
              icon={GitCompare}
              title="No related projects"
              description="This project shares neither a technology nor a contributor with any other project."
            />
          }
        >
          <ul className="space-y-4">
            {related.map((project) => (
              <li key={project.id} className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/projects/${project.id}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {project.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {project.domainName ?? "No domain"}
                      {project.sharedPeople > 0
                        ? ` · ${project.sharedPeople} shared contributor${
                            project.sharedPeople === 1 ? "" : "s"
                          }`
                        : ""}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 font-normal tabular-nums">
                    {project.sharedCount} shared
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1">
                  {project.sharedTechnologies.slice(0, 6).map((technology) => (
                    <Badge key={technology} variant="secondary" className="font-normal">
                      {technology}
                    </Badge>
                  ))}
                  {project.sharedTechnologies.length > 6 ? (
                    <Badge variant="outline" className="font-normal">
                      +{project.sharedTechnologies.length - 6}
                    </Badge>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </AsyncBoundary>
      </CardContent>
    </Card>
  );
}
