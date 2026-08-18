"use client";

import { Boxes, Database, FolderGit2, Users } from "lucide-react";
import { useEffect } from "react";

import { AsyncBoundary } from "@/components/shared/async-boundary";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingCards } from "@/components/shared/loading-state";
import { StatCard } from "@/components/shared/stat-card";
import { TopTechnologyList } from "@/features/graph/components/top-technology-list";
import {
  selectGraphIsEmpty,
  selectGraphOverview,
  selectGraphOverviewError,
  selectGraphOverviewStatus,
  selectTopTechnologies,
} from "@/features/graph/redux/graph-selectors";
import { fetchGraphOverview } from "@/features/graph/redux/graph-thunks";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function GraphOverviewPanel() {
  const dispatch = useAppDispatch();

  const overview = useAppSelector(selectGraphOverview);
  const status = useAppSelector(selectGraphOverviewStatus);
  const error = useAppSelector(selectGraphOverviewError);
  const topTechnologies = useAppSelector(selectTopTechnologies);
  const isEmpty = useAppSelector(selectGraphIsEmpty);

  useEffect(() => {
    dispatch(fetchGraphOverview());
  }, [dispatch]);

  return (
    <AsyncBoundary
      status={status}
      error={error}
      isEmpty={isEmpty}
      loading={<LoadingCards count={4} />}
      onRetry={() => dispatch(fetchGraphOverview())}
      empty={
        <EmptyState
          icon={Database}
          title="The graph is empty"
          description="No nodes were found in CognoDB. Run `yarn seed` to load the dataset, then reload this page."
        />
      }
    >
      {overview ? (
        <div className="space-y-10">
          <section aria-labelledby="graph-size">
            <h2 id="graph-size" className="sr-only">
              Graph size
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Developers"
                value={overview.counts.developers}
                hint={`${overview.counts.collaborations.toLocaleString()} collaboration links`}
                icon={Users}
              />
              <StatCard
                label="Technologies"
                value={overview.counts.technologies}
                hint={`${overview.counts.skillEdges.toLocaleString()} skill relationships`}
                icon={Boxes}
              />
              <StatCard
                label="Projects"
                value={overview.counts.projects}
                hint={`${overview.counts.projectContributions.toLocaleString()} contributions`}
                icon={FolderGit2}
              />
              <StatCard
                label="Domains"
                value={overview.counts.domains}
                hint="Industry areas projects belong to"
                icon={Database}
              />
            </div>
          </section>

          <TopTechnologyList technologies={topTechnologies} />
        </div>
      ) : null}
    </AsyncBoundary>
  );
}
