"use client";

import { useEffect } from "react";

/**
 * Last line of defence: catches failures in the root layout itself, where the
 * app shell (and therefore `error.tsx`) is unavailable. It must render its own
 * <html> and <body>, and cannot rely on the design system being mounted, so the
 * styling here is intentionally self-contained.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global]", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          margin: 0,
          padding: "2rem",
          background: "#fff",
          color: "#0a0a0a",
        }}
      >
        <main style={{ maxWidth: "28rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>
            The application failed to start
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#525252", lineHeight: 1.6 }}>
            An unexpected error prevented the page from rendering. Please reload
            and try again.
          </p>
          <button
            onClick={reset}
            style={{
              marginTop: "1.25rem",
              padding: "0.5rem 1rem",
              fontSize: "0.875rem",
              borderRadius: "0.5rem",
              border: "1px solid #d4d4d4",
              background: "#fafafa",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
