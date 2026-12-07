"use client";

import Link from "next/link";
import { IconRefresh } from "@tabler/icons-react";
import Button from "@/components/buyer-flow/ui/button";

export default function ErrorScreen({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="error-shell">
      <div className="error-symbol">!</div>
      <p className="eyebrow">Something went wrong</p>
      <h1>Sorry, we couldn’t load this page.</h1>
      <p>Your payment status has not been changed. Try the request again or return home.</p>
      <div className="button-row"><Button onClick={retry} icon={<IconRefresh size={16} />}>Retry</Button><Link href="/" className="button button--secondary button--md">Go home</Link></div>
      <code className="request-id">Request ID: {error.digest ?? "not-available"}</code>
    </main>
  );
}
