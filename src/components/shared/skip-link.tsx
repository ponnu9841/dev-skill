import { cn } from "@/lib/utils";

/**
 * Hidden until focused. Used to jump over regions that would otherwise be a long
 * sequence of tab stops — the main nav, and the graph canvas, which can present
 * a hundred focusable nodes at depth 3.
 */
export function SkipLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cn(
        "sr-only rounded-md bg-background px-3 py-2 text-sm font-medium ring-2 ring-ring",
        "focus:not-sr-only focus:absolute focus:z-50",
        className,
      )}
    >
      {children}
    </a>
  );
}
