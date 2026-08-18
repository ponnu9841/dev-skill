import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/**
 * Initials avatar with a deterministic tint, so the same person keeps the same
 * colour everywhere they appear. Takes plain strings rather than a Developer,
 * which is why it can live here rather than inside the developers feature.
 */

const TINTS = [
  "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  "bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200",
  "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200",
  "bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200",
];

function tintFor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return TINTS[hash % TINTS.length];
}

function initialsFor(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

interface PersonAvatarProps {
  name: string;
  seed: string;
  className?: string;
}

export function PersonAvatar({ name, seed, className }: PersonAvatarProps) {
  return (
    <Avatar className={cn("size-10", className)}>
      <AvatarFallback className={cn("font-medium", tintFor(seed))}>
        {initialsFor(name)}
      </AvatarFallback>
    </Avatar>
  );
}
