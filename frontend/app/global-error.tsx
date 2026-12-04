"use client";
import "@/styles/globals.css";
import StatusPage from "@/components/patterns/status-page";
import { Button } from "@/components/ui/button";
import { ERROR_BODY, ERROR_TITLE, RETRY_LABEL } from "@/lib/site/constants";

export default function GlobalError({ reset }: { reset: () => void }) {
    return (
        <html lang="en">
            <body>
                <StatusPage title={ERROR_TITLE} body={ERROR_BODY}>
                    <Button onClick={reset}>{RETRY_LABEL}</Button>
                </StatusPage>
            </body>
        </html>
    );
}
