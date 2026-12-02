"use client";

import { useEffect } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/ui/error-state";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error(error);
    }
  }, [error]);

  return (
    <PageContainer width="prose">
      <div className="py-16">
        <ErrorState onRetry={reset} />
        {error.digest ? (
          <p className="mt-4 text-center text-xs text-muted">
            错误编号：{error.digest}
          </p>
        ) : null}
      </div>
    </PageContainer>
  );
}
