"use client";

import { ErrorState } from "@/components/hrms/ui";

export default function HrmsWorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      title="Something went wrong"
      message={
        error.message ||
        "An unexpected error occurred while loading this workspace view."
      }
      onRetry={reset}
    />
  );
}
