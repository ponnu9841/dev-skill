"use client";

import { ArrowLeft, FolderGit2, Users } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PersonAvatar } from "@/components/shared/person-avatar";
import { RelatedTechnologiesPanel } from "@/features/technologies/components/related-technologies-panel";
import {
  selectTechnologyAdopters,
  selectTechnologyDetailError,
  selectTechnologyDetailStatus,
  selectTechnologyProfile,
  selectTechnologyProjects,
} from "@/store/features/technologies/technology-selectors";
import { detailCleared } from "@/store/features/technologies/technology-slice";
import {
  fetchRelatedTechnologies,
  fetchTechnologyDetail,
} from "@/store/features/technologies/technology-thunks";
import { categoryLabel } from "@/features/technologies/types/technology-types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function TechnologyDetailView({ technologyId }: { technologyId: string }) {
  const dispatch = useAppDispatch();

  const profile = useAppSelector(selectTechnologyProfile);
  const status = useAppSelector(selectTechnologyDetailStatus);
  const error = useAppSelector(selectTechnologyDetailError);
  const adopters = useAppSelector(selectTechnologyAdopters);
  const projects = useAppSelector(selectTechnologyProjects);

  useEffect(() => {
    dispatch(fetchTechnologyDetail(technologyId));
    dispatch(fetchRelatedTechnologies(technologyId));
    return () => {
      dispatch(detailCleared());
    };
  }, [dispatch, technologyId]);

  // Re-dispatches every request this page owns, not just the profile.
  const retry = useCallback(() => {
    dispatch(fetchTechnologyDetail(technologyId));
    dispatch(fetchRelatedTechnologies(technologyId));
  }, [dispatch, technologyId]);

  return (
    <div className="space-y-8">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/technologies">
          <ArrowLeft className="size-4" aria-hidden="true" />
          All technologies
        </Link>
      </Button>

      <AsyncBoundary
        status={status}
        error={error}
        onRetry={retry}
        loading={
          <div className="space-y-4">
            <Skeleton className="h-8 w-56" />
            <LoadingState rows={3} label="Loading technology" />
          </div>
        }
      >
        {profile ? (
          <div className="space-y-8">
            <header className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">
                  {profile.name}
                </h1>
                <Badge variant="secondary" className="font-normal">
                  {categoryLabel(profile.category)}
                </Badge>
              </div>
              <p className="max-w-2xl text-muted-foreground text-pretty">
                {profile.description}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="gap-1 font-normal">
                  <Users className="size-3" aria-hidden="true" />
                  {profile.developerCount} developers
                </Badge>
                <Badge variant="outline" className="gap-1 font-normal">
                  <FolderGit2 className="size-3" aria-hidden="true" />
                  {profile.projectCount} projects
                </Badge>
                {profile.developerCount > 0 ? (
                  <Badge variant="outline" className="font-normal">
                    avg proficiency {profile.avgProficiency.toFixed(1)} / 5
                  </Badge>
                ) : null}
              </div>
            </header>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <div className="min-w-0">
              <h2 className="sr-only">Developers and projects using this technology</h2>
              <Tabs defaultValue="developers" className="min-w-0">
                <TabsList>
                  <TabsTrigger value="developers">
                    Developers ({profile.developerCount})
                  </TabsTrigger>
                  <TabsTrigger value="projects">
                    Projects ({profile.projectCount})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="developers" className="pt-6">
                  {adopters.length === 0 ? (
                    <EmptyState
                      title="Nobody lists this skill"
                      description="No developer in the graph has a KNOWS relationship to this technology."
                    />
                  ) : (
                    <ul className="divide-y">
                      {adopters.map((adopter) => (
                        <li
                          key={adopter.id}
                          className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <PersonAvatar
                              name={adopter.name}
                              seed={adopter.avatarSeed}
                              className="size-9"
                            />
                            <div className="min-w-0">
                              <Link
                                href={`/developers/${adopter.id}`}
                                className="text-sm font-medium hover:underline"
                              >
                                {adopter.name}
                              </Link>
                              <p className="truncate text-xs text-muted-foreground">
                                {adopter.title}
                              </p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground tabular-nums">
                            <span>{adopter.yearsUsed}y</span>
                            <span className="font-medium text-foreground">
                              {adopter.proficiency}/5
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>

                <TabsContent value="projects" className="pt-6">
                  {projects.length === 0 ? (
                    <EmptyState
                      title="Not used by any project"
                      description="No project in the graph has a USES relationship to this technology."
                    />
                  ) : (
                    <ul className="space-y-4">
                      {projects.map((project) => (
                        <li key={project.id}>
                          <Card>
                            <CardContent className="space-y-2">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <Link
                                  href={`/projects/${project.id}`}
                                  className="font-medium hover:underline"
                                >
                                  {project.name}
                                </Link>
                                <div className="flex shrink-0 gap-1.5">
                                  <Badge
                                    variant={
                                      project.importance === "core"
                                        ? "default"
                                        : "outline"
                                    }
                                    className="font-normal"
                                  >
                                    {project.importance}
                                  </Badge>
                                  {project.domainName ? (
                                    <Badge variant="secondary" className="font-normal">
                                      {project.domainName}
                                    </Badge>
                                  ) : null}
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground text-pretty">
                                {project.description}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Started {project.startedYear} &middot;{" "}
                                {project.teamSize} contributor
                                {project.teamSize === 1 ? "" : "s"}
                              </p>
                            </CardContent>
                          </Card>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>
              </Tabs>
              </div>

              <RelatedTechnologiesPanel
                technologyId={technologyId}
                technologyName={profile.name}
              />
            </div>
          </div>
        ) : null}
      </AsyncBoundary>
    </div>
  );
}
