"use client";

import { Share2 } from "lucide-react";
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
  selectCoOccurringTechnologies,
  selectDeclaredRelations,
  selectRelatedError,
  selectRelatedStatus,
} from "@/features/technologies/redux/technology-selectors";
import { fetchRelatedTechnologies } from "@/features/technologies/redux/technology-thunks";
import type { DeclaredRelation } from "@/features/technologies/types/technology-types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

/**
 * `kind` is directional, so the phrasing flips with the edge direction.
 * Viewing JavaScript, the TypeScript edge reads "TypeScript builds on this",
 * not "builds on TypeScript".
 */
function relationLabel(relation: DeclaredRelation, subject: string): string {
  const { kind, isOutgoing, name } = relation;

  if (kind === "builds_on") {
    return isOutgoing ? `${subject} builds on ${name}` : `${name} builds on ${subject}`;
  }
  if (kind === "alternative") return `Alternative to ${subject}`;
  if (kind === "complements") return `Commonly paired with ${subject}`;
  return kind.replace("_", " ");
}

export function RelatedTechnologiesPanel({
  technologyId,
  technologyName,
}: {
  technologyId: string;
  technologyName: string;
}) {
  const dispatch = useAppDispatch();

  const declared = useAppSelector(selectDeclaredRelations);
  const coOccurring = useAppSelector(selectCoOccurringTechnologies);
  const status = useAppSelector(selectRelatedStatus);
  const error = useAppSelector(selectRelatedError);

  const retry = useCallback(
    () => void dispatch(fetchRelatedTechnologies(technologyId)),
    [dispatch, technologyId],
  );

  const isEmpty = declared.length === 0 && coOccurring.length === 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Related technologies</CardTitle>
        <CardDescription>
          Declared relationships, plus technologies discovered by walking
          Technology → Project ← Technology.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AsyncBoundary
          status={status}
          error={error}
          isEmpty={isEmpty}
          onRetry={retry}
          loading={<LoadingState rows={3} label="Finding related technologies" />}
          empty={
            <EmptyState
              icon={Share2}
              title="No related technologies"
              description="Nothing is declared as related, and this technology does not share a project with any other."
            />
          }
        >
          <div className="space-y-6">
            {declared.length > 0 ? (
              <section className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Declared relationships
                </h3>
                <ul className="space-y-2">
                  {declared.map((relation) => (
                    <li
                      key={`${relation.id}-${relation.kind}`}
                      className="flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/technologies/${relation.id}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {relation.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {relationLabel(relation, technologyName)}
                        </p>
                      </div>
                      <Badge variant="outline" className="shrink-0 font-normal tabular-nums">
                        {Math.round(relation.strength * 100)}%
                      </Badge>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {coOccurring.length > 0 ? (
              <section className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Used together in projects
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {coOccurring.map((item) => (
                    <li key={item.id}>
                      <Link href={`/technologies/${item.id}`}>
                        <Badge
                          variant="secondary"
                          className="font-normal hover:bg-secondary/70"
                        >
                          {item.name}
                          <span className="ml-1 text-muted-foreground tabular-nums">
                            {item.sharedProjects}
                          </span>
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </AsyncBoundary>
      </CardContent>
    </Card>
  );
}
