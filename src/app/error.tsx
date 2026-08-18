"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

/**
 * Route-level error boundary. Catches anything a Server Component or a render
 * throws — including a database failure during `generateMetadata` — so a broken
 * page still arrives inside the app shell rather than as a blank screen.
 *
 * `error.message` is deliberately not rendered: in production it may carry
 * internals, and every failure the user can act on already has a friendly
 * message from the API layer.
 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[route]", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-xl font-semibold tracking-tight">
        This page could not be loaded
      </h1>
      <p className="text-sm text-muted-foreground text-pretty">
        Something went wrong while building this view. The graph database may be
        unreachable — trying again often resolves it.
      </p>
      {error.digest ? (
        <p className="font-mono text-xs text-muted-foreground">
          Reference: {error.digest}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={reset}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Back to overview</Link>
        </Button>
      </div>
    </div>
  );
}
