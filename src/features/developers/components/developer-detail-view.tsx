"use client";

import { ArrowLeft, Boxes, FolderGit2, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PersonAvatar } from "@/components/shared/person-avatar";
import { DeveloperCollaboratorList } from "@/features/developers/components/developer-collaborator-list";
import { DeveloperProjectList } from "@/features/developers/components/developer-project-list";
import { DeveloperSkillList } from "@/features/developers/components/developer-skill-list";
import { RecommendedSkillsPanel } from "@/features/developers/components/recommended-skills-panel";
import { SimilarDevelopersPanel } from "@/features/developers/components/similar-developers-panel";
import {
  selectDeveloperCollaborators,
  selectDeveloperDetailError,
  selectDeveloperDetailStatus,
  selectDeveloperProfile,
  selectDeveloperProjects,
  selectSkillsByCategory,
} from "@/store/features/developers/developer-selectors";
import { detailCleared } from "@/store/features/developers/developer-slice";
import {
  fetchDeveloperDetail,
  fetchRecommendedSkills,
  fetchSimilarDevelopers,
} from "@/store/features/developers/developer-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

function ProfileSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="size-16 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <LoadingState rows={2} label="Loading developer profile" />
    </div>
  );
}

export function DeveloperDetailView({ developerId }: { developerId: string }) {
  const dispatch = useAppDispatch();

  const profile = useAppSelector(selectDeveloperProfile);
  const status = useAppSelector(selectDeveloperDetailStatus);
  const error = useAppSelector(selectDeveloperDetailError);
  const skillGroups = useAppSelector(selectSkillsByCategory);
  const projects = useAppSelector(selectDeveloperProjects);
  const collaborators = useAppSelector(selectDeveloperCollaborators);

  useEffect(() => {
    // Three independent requests: the profile is one traversal from a single
    // anchor, while similarity and recommendations are the expensive multi-hop
    // queries and get their own skeletons rather than blocking the page.
    dispatch(fetchDeveloperDetail(developerId));
    dispatch(fetchSimilarDevelopers(developerId));
    dispatch(fetchRecommendedSkills(developerId));

    return () => {
      dispatch(detailCleared());
    };
  }, [dispatch, developerId]);

  // A page-level retry means "reload this page", so it re-dispatches every
  // request the page owns. The side panels keep their own retry for the case
  // where only that panel failed.
  const retry = useCallback(() => {
    dispatch(fetchDeveloperDetail(developerId));
    dispatch(fetchSimilarDevelopers(developerId));
    dispatch(fetchRecommendedSkills(developerId));
  }, [dispatch, developerId]);

  return (
    <div className="space-y-8">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link href="/developers">
          <ArrowLeft className="size-4" aria-hidden="true" />
          All developers
        </Link>
      </Button>

      <AsyncBoundary
        status={status}
        error={error}
        onRetry={retry}
        loading={<ProfileSkeleton />}
      >
        {profile ? (
          <div className="space-y-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <PersonAvatar
                  name={profile.name}
                  seed={profile.avatarSeed}
                  className="size-16 text-lg"
                />
                <div className="space-y-2">
                  <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                      {profile.name}
                    </h1>
                    <p className="text-muted-foreground">{profile.title}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {profile.location}
                    </span>
                    <span>{profile.yearsExperience} years experience</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Badge variant="secondary" className="gap-1 font-normal">
                  <Boxes className="size-3" aria-hidden="true" />
                  {profile.skillCount} skills
                </Badge>
                <Badge variant="secondary" className="gap-1 font-normal">
                  <FolderGit2 className="size-3" aria-hidden="true" />
                  {profile.projectCount} projects
                </Badge>
                <Badge variant="secondary" className="gap-1 font-normal">
                  <Users className="size-3" aria-hidden="true" />
                  {profile.collaboratorCount} collaborators
                </Badge>
              </div>
            </header>

            {profile.bio ? (
              <Card>
                <CardContent>
                  <p className="text-sm text-pretty">{profile.bio}</p>
                </CardContent>
              </Card>
            ) : null}

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <div className="min-w-0">
              <h2 className="sr-only">Skills, projects and collaborators</h2>
              <Tabs defaultValue="skills" className="min-w-0">
                <TabsList>
                  <TabsTrigger value="skills">
                    Skills ({profile.skillCount})
                  </TabsTrigger>
                  <TabsTrigger value="projects">
                    Projects ({profile.projectCount})
                  </TabsTrigger>
                  <TabsTrigger value="collaborators">
                    Collaborators ({profile.collaboratorCount})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="skills" className="pt-6">
                  <DeveloperSkillList groups={skillGroups} />
                </TabsContent>
                <TabsContent value="projects" className="pt-6">
                  <DeveloperProjectList projects={projects} />
                </TabsContent>
                <TabsContent value="collaborators" className="pt-6">
                  <DeveloperCollaboratorList collaborators={collaborators} />
                </TabsContent>
              </Tabs>
              </div>

              <div className="space-y-6">
                <RecommendedSkillsPanel developerId={developerId} />
                <SimilarDevelopersPanel developerId={developerId} />
              </div>
            </div>
          </div>
        ) : null}
      </AsyncBoundary>
    </div>
  );
}
