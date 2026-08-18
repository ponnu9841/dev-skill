import { Boxes, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { ProjectSummary } from "@/features/projects/types/project-types";

export function ProjectCard({ project }: { project: ProjectSummary }) {
  return (
    <Card className="relative transition-colors hover:border-foreground/20 focus-within:border-foreground/30">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h3 className="leading-tight font-medium">
              <Link
                href={`/projects/${project.id}`}
                className="after:absolute after:inset-0 hover:underline focus-visible:underline"
              >
                {project.name}
              </Link>
            </h3>
            {project.domainName ? (
              <p className="text-xs text-muted-foreground">{project.domainName}</p>
            ) : null}
          </div>
          <Badge variant="outline" className="shrink-0 font-normal capitalize">
            {project.status}
          </Badge>
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground text-pretty">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {project.topTechnologies.map((technology) => (
            <Badge key={technology} variant="secondary" className="font-normal">
              {technology}
            </Badge>
          ))}
          {project.technologyCount > project.topTechnologies.length ? (
            <Badge variant="outline" className="font-normal">
              +{project.technologyCount - project.topTechnologies.length}
            </Badge>
          ) : null}
        </div>

        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Team size</dt>
            <dd>
              {project.teamSize} contributor{project.teamSize === 1 ? "" : "s"}
            </dd>
          </div>
          <div className="flex items-center gap-1">
            <Boxes className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Technologies</dt>
            <dd>{project.technologyCount} technologies</dd>
          </div>
          <div>
            <dt className="sr-only">Started</dt>
            <dd>since {project.startedYear}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
