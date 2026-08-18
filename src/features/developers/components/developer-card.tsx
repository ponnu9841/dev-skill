import { FolderGit2, MapPin, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PersonAvatar } from "@/components/shared/person-avatar";
import type { DeveloperSummary } from "@/features/developers/types/developer-types";

export function DeveloperCard({ developer }: { developer: DeveloperSummary }) {
  return (
    <Card className="relative transition-colors hover:border-foreground/20 focus-within:border-foreground/30">
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3">
          <PersonAvatar name={developer.name} seed={developer.avatarSeed} />
          <div className="min-w-0 space-y-0.5">
            <h3 className="leading-tight font-medium">
              {/* Stretched link: the whole card is the hit target, but the
                  accessible name stays on the actual anchor. */}
              <Link
                href={`/developers/${developer.id}`}
                className="after:absolute after:inset-0 hover:underline focus-visible:underline"
              >
                {developer.name}
              </Link>
            </h3>
            <p className="truncate text-sm text-muted-foreground">
              {developer.title}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {developer.topSkills.map((skill) => (
            <Badge key={skill} variant="secondary" className="font-normal">
              {skill}
            </Badge>
          ))}
          {developer.skillCount > developer.topSkills.length ? (
            <Badge variant="outline" className="font-normal">
              +{developer.skillCount - developer.topSkills.length}
            </Badge>
          ) : null}
        </div>

        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Location</dt>
            <dd>{developer.location}</dd>
          </div>
          <div className="flex items-center gap-1">
            <FolderGit2 className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Projects</dt>
            <dd>
              {developer.projectCount} project
              {developer.projectCount === 1 ? "" : "s"}
            </dd>
          </div>
          <div className="flex items-center gap-1">
            <Users className="size-3.5" aria-hidden="true" />
            <dt className="sr-only">Collaborators</dt>
            <dd>{developer.collaboratorCount} collaborators</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
