import { Compass } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <div className="rounded-full bg-muted p-3">
        <Compass className="size-5 text-muted-foreground" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-sm text-muted-foreground text-pretty">
        That route does not exist in this application. Everything is reachable
        from the sections below.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href="/">Overview</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/developers">Developers</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/technologies">Technologies</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/projects">Projects</Link>
        </Button>
      </div>
    </div>
  );
}
