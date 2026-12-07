"use client";

import ErrorScreen from "@/components/buyer-flow/common/error-screen";

export default function ErrorPage({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return <ErrorScreen error={error} retry={unstable_retry} />;
}
