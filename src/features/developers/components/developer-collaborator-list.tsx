import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { PersonAvatar } from "@/components/shared/person-avatar";
import type { DeveloperCollaborator } from "@/features/developers/types/developer-types";

export function DeveloperCollaboratorList({
  collaborators,
}: {
  collaborators: DeveloperCollaborator[];
}) {
  if (collaborators.length === 0) {
    return (
      <EmptyState
        title="No collaborators"
        description="This developer does not share a project with anyone else in the graph."
      />
    );
  }

  return (
    <ul className="divide-y">
      {collaborators.map((collaborator) => (
        <li
          key={collaborator.id}
          className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
        >
          <div className="flex min-w-0 items-start gap-3">
            <PersonAvatar
              name={collaborator.name}
              seed={collaborator.avatarSeed}
              className="size-9"
            />
            <div className="min-w-0 space-y-1">
              <Link
                href={`/developers/${collaborator.id}`}
                className="text-sm font-medium hover:underline"
              >
                {collaborator.name}
              </Link>
              <p className="truncate text-xs text-muted-foreground">
                {collaborator.title}
              </p>
              <div className="flex flex-wrap gap-1">
                {collaborator.sharedProjects.map((project) => (
                  <Badge
                    key={project}
                    variant="secondary"
                    className="font-normal"
                  >
                    {project}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {collaborator.projectCount} shared
          </span>
        </li>
      ))}
    </ul>
  );
}
