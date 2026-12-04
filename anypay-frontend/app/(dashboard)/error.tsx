"use client";
import Link from "next/link";
import StatusPage from "@/components/patterns/status-page";
import { Button } from "@/components/ui/button";
import { PAGE_PENDING_COPY } from "@/lib/shell/constants";
import { ANALYTICS_ROUTE } from "@/lib/analytics/constants";
import { ERROR_BODY, ERROR_TITLE, RETRY_LABEL } from "@/lib/site/constants";

export default function DashboardError({ reset }: { reset: () => void }) {
    return (
        <StatusPage title={ERROR_TITLE} body={ERROR_BODY} inShell>
            <Button onClick={reset}>{RETRY_LABEL}</Button>
            <Button
                variant="outline"
                nativeButton={false}
                render={<Link href={ANALYTICS_ROUTE} />}
            >
                {PAGE_PENDING_COPY.back}
            </Button>
        </StatusPage>
    );
}
