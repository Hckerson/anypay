"use client";
import Link from "next/link";
import StatusPage from "@/components/patterns/status-page";
import { Button } from "@/components/ui/button";
import { HOME_ROUTE } from "@/lib/constants";
import {
    ERROR_BODY,
    ERROR_TITLE,
    HOME_LABEL,
    RETRY_LABEL,
} from "@/lib/site/constants";

export default function ErrorPage({ reset }: { reset: () => void }) {
    return (
        <StatusPage title={ERROR_TITLE} body={ERROR_BODY}>
            <Button onClick={reset}>{RETRY_LABEL}</Button>
            <Button
                variant="outline"
                nativeButton={false}
                render={<Link href={HOME_ROUTE} />}
            >
                {HOME_LABEL}
            </Button>
        </StatusPage>
    );
}
