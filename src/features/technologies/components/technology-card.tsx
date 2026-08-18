import { FolderGit2, Share2, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  categoryLabel,
  type TechnologySummary,
} from "@/features/technologies/types/technology-types";

export function TechnologyCard({ technology }: { technology: TechnologySummary }) {
  return (
    <Card className="relative transition-colors hover:border-foreground/20 focus-within:border-foreground/30">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="leading-tight font-medium">
            <Link
              href={`/technologies/${technology.id}`}
              className="after:absolute after:inset-0 hover:underline focus-visible:underline"
            >
              {technology.name}
            </Link>
          </h3>
          <Badge variant="secondary" className="shrink-0 font-normal">
            {categoryLabel(technology.category)}
          </Badge>
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground text-pretty">
          {technology.description}
        </p>

        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Developers</dt>
            <dd>{technology.developerCount} developers</dd>
          </div>
          <div className="flex items-center gap-1">
            <FolderGit2 className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Projects</dt>
            <dd>{technology.projectCount} projects</dd>
          </div>
          <div className="flex items-center gap-1">
            <Share2 className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Related technologies</dt>
            <dd>{technology.relatedCount} related</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
