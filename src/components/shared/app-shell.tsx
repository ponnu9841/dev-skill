"use client";

import { Boxes, FolderGit2, Share2, Users, Workflow } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SkipLink } from "@/components/shared/skip-link";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/**
 * `enabled: false` marks a destination whose route has not been built yet. It
 * renders as inert rather than as a link, so the shell never points at a 404.
 * Each phase flips its own entry on.
 */
const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: Workflow, enabled: true },
  { href: "/developers", label: "Developers", icon: Users, enabled: true },
  { href: "/technologies", label: "Technologies", icon: Boxes, enabled: true },
  { href: "/projects", label: "Projects", icon: FolderGit2, enabled: true },
  { href: "/graph", label: "Graph", icon: Share2, enabled: true },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <TooltipProvider delayDuration={200}>
    <div className="relative flex min-h-full flex-col">
      <SkipLink href="#main-content" className="focus:top-3 focus:left-3">
        Skip to main content
      </SkipLink>
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Share2 className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Developer Skill Graph</span>
            <span className="sm:hidden">DSG</span>
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              const className = cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors",
                isActive
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              );

              if (!item.enabled) {
                return (
                  <span
                    key={item.href}
                    aria-disabled="true"
                    title="Coming in a later phase"
                    className={cn(className, "cursor-not-allowed opacity-40 hover:bg-transparent")}
                  >
                    <item.icon className="size-3.5" aria-hidden="true" />
                    {item.label}
                  </span>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={className}
                >
                  <item.icon className="size-3.5" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 focus:outline-none sm:px-6"
      >
        {children}
      </main>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground sm:px-6">
          Graph data served from CognoDB over the Neo4j Bolt driver. All database
          access happens on the server.
        </div>
      </footer>
    </div>
    </TooltipProvider>
  );
}
