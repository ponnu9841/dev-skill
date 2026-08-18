import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import type { DeveloperSkill } from "@/features/developers/types/developer-types";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<string, string> = {
  language: "Languages",
  frontend: "Frontend",
  backend: "Backend",
  database: "Databases",
  infrastructure: "Infrastructure",
  "machine-learning": "Machine learning",
};

/** Five discrete pips read more honestly than a bar for a 1–5 rating. */
function ProficiencyMeter({ value }: { value: number }) {
  return (
    <span
      className="flex items-center gap-0.5"
      role="img"
      aria-label={`Proficiency ${value} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "h-1.5 w-3 rounded-full",
            index < value ? "bg-primary" : "bg-muted",
          )}
        />
      ))}
    </span>
  );
}

interface DeveloperSkillListProps {
  groups: { category: string; items: DeveloperSkill[] }[];
}

export function DeveloperSkillList({ groups }: DeveloperSkillListProps) {
  if (groups.length === 0) {
    return (
      <EmptyState
        title="No skills recorded"
        description="This developer has no KNOWS relationships in the graph."
      />
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.category} className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            {CATEGORY_LABELS[group.category] ?? group.category}
          </h3>
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {group.items.map((skill) => (
              <li
                key={skill.id}
                className="flex items-center justify-between gap-3"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-sm">{skill.name}</span>
                  <Badge variant="outline" className="shrink-0 font-normal">
                    {skill.yearsUsed}y
                  </Badge>
                </span>
                <ProficiencyMeter value={skill.proficiency} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
