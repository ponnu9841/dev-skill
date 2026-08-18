import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import type { TopTechnology } from "@/features/graph/types/graph-types";

interface TopTechnologyListProps {
  technologies: TopTechnology[];
}

export function TopTechnologyList({ technologies }: TopTechnologyListProps) {
  const maxDevelopers = Math.max(
    1,
    ...technologies.map((technology) => technology.developerCount),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Most adopted technologies</CardTitle>
        <CardDescription>
          Ranked by how many developers list the technology as a skill.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {technologies.length === 0 ? (
          <EmptyState
            title="No technologies yet"
            description="Seed the graph to see adoption across the developer network."
          />
        ) : (
          <ul className="space-y-3">
            {technologies.map((technology) => (
              <li key={technology.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {technology.name}
                    <Badge variant="secondary" className="font-normal">
                      {technology.category.replace("-", " ")}
                    </Badge>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {technology.developerCount} developers &middot;{" "}
                    {technology.projectCount} projects
                  </span>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-full bg-muted"
                  role="img"
                  aria-label={`${technology.developerCount} of ${maxDevelopers} developers`}
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${(technology.developerCount / maxDevelopers) * 100}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
