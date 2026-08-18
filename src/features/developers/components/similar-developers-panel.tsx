"use client";

import { UserSearch } from "lucide-react";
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
import { PersonAvatar } from "@/components/shared/person-avatar";
import {
  selectSimilarDevelopers,
  selectSimilarError,
  selectSimilarStatus,
} from "@/store/features/developers/developer-selectors";
import { fetchSimilarDevelopers } from "@/store/features/developers/developer-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function SimilarDevelopersPanel({ developerId }: { developerId: string }) {
  const dispatch = useAppDispatch();

  const matches = useAppSelector(selectSimilarDevelopers);
  const status = useAppSelector(selectSimilarStatus);
  const error = useAppSelector(selectSimilarError);

  const retry = useCallback(
    () => void dispatch(fetchSimilarDevelopers(developerId)),
    [dispatch, developerId],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Similar developers</CardTitle>
        <CardDescription>
          Ranked by Jaccard overlap of skill sets — shared skills divided by the
          combined set.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncBoundary
          status={status}
          error={error}
          isEmpty={matches.length === 0}
          onRetry={retry}
          loading={<LoadingState rows={3} label="Finding similar developers" />}
          empty={
            <EmptyState
              icon={UserSearch}
              title="No overlap found"
              description="Nobody else in the graph shares a skill with this developer."
            />
          }
        >
          <ul className="space-y-4">
            {matches.map((match) => (
              <li key={match.id} className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <PersonAvatar
                      name={match.name}
                      seed={match.avatarSeed}
                      className="size-8"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/developers/${match.id}`}
                        className="text-sm font-medium hover:underline"
                      >
                        {match.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {match.title}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-medium tabular-nums">
                    {Math.round(match.similarity * 100)}%
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {match.sharedSkills.slice(0, 6).map((skill) => (
                    <Badge key={skill} variant="secondary" className="font-normal">
                      {skill}
                    </Badge>
                  ))}
                  {match.sharedSkills.length > 6 ? (
                    <Badge variant="outline" className="font-normal">
                      +{match.sharedSkills.length - 6}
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
