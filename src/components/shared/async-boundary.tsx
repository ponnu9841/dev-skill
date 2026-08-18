"use client";

import type { ReactNode } from "react";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import type { AppError, AsyncStatus } from "@/lib/http/api-error";

interface AsyncBoundaryProps {
  status: AsyncStatus;
  error: AppError | null;
  /** True when the request succeeded but returned nothing to show. */
  isEmpty?: boolean;
  loading?: ReactNode;
  empty?: ReactNode;
  onRetry?: () => void;
  children: ReactNode;
}

/**
 * The single place the four async states are turned into UI, so that every
 * feature renders idle/loading/error/empty consistently instead of each one
 * inventing its own ternary chain.
 */
export function AsyncBoundary({
  status,
  error,
  isEmpty = false,
  loading,
  empty,
  onRetry,
  children,
}: AsyncBoundaryProps) {
  if (status === "idle" || status === "loading") {
    return <>{loading ?? <LoadingState />}</>;
  }

  if (status === "failed" && error) {
    return <ErrorState error={error} onRetry={onRetry} />;
  }

  if (isEmpty && empty) {
    return <>{empty}</>;
  }

  return <>{children}</>;
}
