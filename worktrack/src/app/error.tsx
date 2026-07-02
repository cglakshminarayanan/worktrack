"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surfaces the real error in the console even in production builds,
    // since Next's default error screen otherwise hides it entirely.
    console.error("WorkTrack runtime error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <AlertTriangle size={32} className="text-signal-rose" />
      <div>
        <p className="font-display text-lg font-semibold">Something went wrong</p>
        <p className="mt-1 max-w-sm text-sm text-muted">
          {error.message || "An unexpected error occurred. Try again, or reload the page."}
        </p>
        {error.digest && <p className="mt-2 font-mono text-xs text-muted">Digest: {error.digest}</p>}
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Reload Page
        </Button>
        <Button onClick={reset}>Try Again</Button>
      </div>
    </div>
  );
}
