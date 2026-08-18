"use client";

import { Lightbulb } from "lucide-react";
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  selectRecommendedSkills,
  selectRecommendedSkillsError,
  selectRecommendedSkillsStatus,
} from "@/features/developers/redux/developer-selectors";
import { fetchRecommendedSkills } from "@/features/developers/redux/developer-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function RecommendedSkillsPanel({
  developerId,
}: {
  developerId: string;
}) {
  const dispatch = useAppDispatch();

  const recommendations = useAppSelector(selectRecommendedSkills);
  const status = useAppSelector(selectRecommendedSkillsStatus);
  const error = useAppSelector(selectRecommendedSkillsError);

  const retry = useCallback(
    () => void dispatch(fetchRecommendedSkills(developerId)),
    [dispatch, developerId],
  );

  const maxPeers = Math.max(1, ...recommendations.map((r) => r.peerCount));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skills to pick up next</CardTitle>
        <CardDescription>
          Technologies known by collaborators up to three hops away in the
          collaboration network, that this developer does not already know.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncBoundary
          status={status}
          error={error}
          isEmpty={recommendations.length === 0}
          onRetry={retry}
          loading={<LoadingState rows={4} label="Traversing the collaboration network" />}
          empty={
            <EmptyState
              icon={Lightbulb}
              title="Nothing new to suggest"
              description="This developer already knows everything their extended network knows."
            />
          }
        >
          <ul className="space-y-3">
            {recommendations.map((recommendation) => (
              <li key={recommendation.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {recommendation.name}
                    <Badge variant="secondary" className="font-normal">
                      {recommendation.category.replace("-", " ")}
                    </Badge>
                  </span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="shrink-0 cursor-help text-xs text-muted-foreground tabular-nums">
                        {recommendation.peerCount} peers
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {recommendation.peerCount} nearby developer
                      {recommendation.peerCount === 1 ? "" : "s"} know this, at an
                      average proficiency of{" "}
                      {recommendation.avgProficiency.toFixed(1)} out of 5.
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-muted"
                  role="img"
                  aria-label={`Known by ${recommendation.peerCount} of ${maxPeers} nearby developers`}
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${(recommendation.peerCount / maxPeers) * 100}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </AsyncBoundary>
      </CardContent>
    </Card>
  );
}
