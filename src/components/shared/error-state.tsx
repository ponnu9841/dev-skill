"use client";

import { AlertTriangle, RefreshCw, WifiOff } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { AppError } from "@/lib/http/api-error";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  error: AppError;
  onRetry?: () => void;
  className?: string;
}

const TITLE_BY_CODE: Record<AppError["code"], string> = {
  BAD_REQUEST: "That request was not valid",
  NOT_FOUND: "Not found",
  DB_UNAVAILABLE: "Graph database unavailable",
  QUERY_FAILED: "Something went wrong",
  QUERY_TIMEOUT: "That traversal took too long",
  NETWORK_ERROR: "You appear to be offline",
};

/**
 * Renders the safe message the API produced. Raw driver errors never reach here —
 * they are logged server-side and replaced before the response is serialised.
 */
export function ErrorState({ error, onRetry, className }: ErrorStateProps) {
  const Icon = error.code === "NETWORK_ERROR" ? WifiOff : AlertTriangle;

  return (
    <Alert variant="destructive" className={cn("flex flex-col gap-3", className)}>
      <Icon className="size-4" aria-hidden="true" />
      <div className="space-y-1">
        <AlertTitle>{TITLE_BY_CODE[error.code]}</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </div>
      {onRetry ? (
        <div>
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : null}
    </Alert>
  );
}
