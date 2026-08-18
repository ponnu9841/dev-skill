"use client";

import { ArrowLeft, Boxes, ExternalLink, Users } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PersonAvatar } from "@/components/shared/person-avatar";
import { RelatedProjectsPanel } from "@/features/projects/components/related-projects-panel";
import {
  selectProjectDetailError,
  selectProjectDetailStatus,
  selectProjectProfile,
  selectProjectTeam,
  selectProjectTechnologies,
} from "@/features/projects/redux/project-selectors";
import { detailCleared } from "@/features/projects/redux/project-slice";
import {
  fetchProjectDetail,
  fetchRelatedProjects,
} from "@/features/projects/redux/project-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

function tenure(fromYear: number, toYear: number | null) {
  return toYear === null ? `${fromYear} – present` : `${fromYear} – ${toYear}`;
}

export function ProjectDetailView({ projectId }: { projectId: string }) {
  const dispatch = useAppDispatch();

  const profile = useAppSelector(selectProjectProfile);
  const status = useAppSelector(selectProjectDetailStatus);
  const error = useAppSelector(selectProjectDetailError);
  const technologies = useAppSelector(selectProjectTechnologies);
  const team = useAppSelector(selectProjectTeam);

  useEffect(() => {
    dispatch(fetchProjectDetail(projectId));
    dispatch(fetchRelatedProjects(projectId));
    return () => {
      dispatch(detailCleared());
    };
  }, [dispatch, projectId]);

  // Re-dispatches every request this page owns, not just the profile.
  const retry = useCallback(() => {
    dispatch(fetchProjectDetail(projectId));
    dispatch(fetchRelatedProjects(projectId));
  }, [dispatch, projectId]);

  const core = technologies.filter((t) => t.importance === "core");
  const supporting = technologies.filter((t) => t.importance !== "core");

  return (
    <div className="space-y-8">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/projects">
          <ArrowLeft className="size-4" aria-hidden="true" />
          All projects
        </Link>
      </Button>

      <AsyncBoundary
        status={status}
        error={error}
        onRetry={retry}
        loading={
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <LoadingState rows={3} label="Loading project" />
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
                <Badge variant="outline" className="font-normal capitalize">
                  {profile.status}
                </Badge>
              </div>
              <p className="max-w-2xl text-muted-foreground text-pretty">
                {profile.description}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {profile.domainName ? (
                  <Badge variant="secondary" className="font-normal">
                    {profile.domainName}
                  </Badge>
                ) : null}
                <Badge variant="outline" className="gap-1 font-normal">
                  <Users className="size-3" aria-hidden="true" />
                  {profile.teamSize} contributors
                </Badge>
                <Badge variant="outline" className="gap-1 font-normal">
                  <Boxes className="size-3" aria-hidden="true" />
                  {profile.technologyCount} technologies
                </Badge>
                <Badge variant="outline" className="font-normal">
                  since {profile.startedYear}
                </Badge>
                {profile.repoUrl ? (
                  <a
                    href={profile.repoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline"
                  >
                    <ExternalLink className="size-3" aria-hidden="true" />
                    Repository
                  </a>
                ) : null}
              </div>
            </header>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <div className="min-w-0">
              <h2 className="sr-only">Technology stack and team</h2>
              <Tabs defaultValue="stack" className="min-w-0">
                <TabsList>
                  <TabsTrigger value="stack">
                    Stack ({profile.technologyCount})
                  </TabsTrigger>
                  <TabsTrigger value="team">Team ({profile.teamSize})</TabsTrigger>
                </TabsList>

                <TabsContent value="stack" className="space-y-6 pt-6">
                  {technologies.length === 0 ? (
                    <EmptyState
                      title="No technologies recorded"
                      description="This project has no USES relationships in the graph."
                    />
                  ) : (
                    [
                      { label: "Core", items: core },
                      { label: "Supporting", items: supporting },
                    ]
                      .filter((group) => group.items.length > 0)
                      .map((group) => (
                        <section key={group.label} className="space-y-3">
                          <h3 className="text-sm font-medium text-muted-foreground">
                            {group.label}
                          </h3>
                          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                            {group.items.map((technology) => (
                              <li
                                key={technology.id}
                                className="flex items-center justify-between gap-3"
                              >
                                <Link
                                  href={`/technologies/${technology.id}`}
                                  className="truncate text-sm hover:underline"
                                >
                                  {technology.name}
                                </Link>
                                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                                  {technology.developerCount} know it
                                </span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      ))
                  )}
                </TabsContent>

                <TabsContent value="team" className="pt-6">
                  {team.length === 0 ? (
                    <EmptyState
                      title="No contributors recorded"
                      description="This project has no WORKED_ON relationships in the graph."
                    />
                  ) : (
                    <ul className="divide-y">
                      {team.map((member) => (
                        <li
                          key={member.id}
                          className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                        >
                          <PersonAvatar
                            name={member.name}
                            seed={member.avatarSeed}
                            className="size-9"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-baseline gap-x-2">
                              <Link
                                href={`/developers/${member.id}`}
                                className="text-sm font-medium hover:underline"
                              >
                                {member.name}
                              </Link>
                              <span className="text-xs text-muted-foreground">
                                {member.role} &middot;{" "}
                                {tenure(member.fromYear, member.toYear)}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground text-pretty">
                              {member.contributions}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </TabsContent>
              </Tabs>
              </div>

              <RelatedProjectsPanel projectId={projectId} />
            </div>
          </div>
        ) : null}
      </AsyncBoundary>
    </div>
  );
}
