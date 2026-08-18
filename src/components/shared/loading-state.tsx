import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  /** How many placeholder rows to render. */
  rows?: number;
  className?: string;
  label?: string;
}

/**
 * Skeleton placeholder. Announces itself politely to assistive tech so a screen
 * reader user is told the region is loading rather than hearing silence.
 */
export function LoadingState({ rows = 3, className, label = "Loading" }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn("space-y-3", className)}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-16 w-full" />
      ))}
    </div>
  );
}

/** Grid of skeleton cards, for stat rows and card lists. */
export function LoadingCards({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}
    >
      <span className="sr-only">Loading</span>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} className="h-28 w-full rounded-xl" />
      ))}
    </div>
  );
}
