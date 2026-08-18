import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { DeveloperProject } from "@/features/developers/types/developer-types";

function tenure(project: DeveloperProject) {
  return project.toYear === null
    ? `${project.fromYear} – present`
    : `${project.fromYear} – ${project.toYear}`;
}

export function DeveloperProjectList({
  projects,
}: {
  projects: DeveloperProject[];
}) {
  if (projects.length === 0) {
    return (
      <EmptyState
        title="No projects recorded"
        description="This developer has no WORKED_ON relationships in the graph."
      />
    );
  }

  return (
    <ul className="space-y-4">
      {projects.map((project) => (
        <li key={project.id}>
          <Card>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <h3 className="font-medium">{project.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {project.role} &middot; {tenure(project)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1.5">
                  {project.domainName ? (
                    <Badge variant="secondary" className="font-normal">
                      {project.domainName}
                    </Badge>
                  ) : null}
                  <Badge variant="outline" className="font-normal capitalize">
                    {project.status}
                  </Badge>
                </div>
              </div>

              <p className="text-sm text-pretty">{project.contributions}</p>

              <p className="text-xs text-muted-foreground">
                {project.description} &middot; {project.technologyCount}{" "}
                technolog{project.technologyCount === 1 ? "y" : "ies"}
              </p>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
