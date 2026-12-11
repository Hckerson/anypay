"use client";

import { useEffect } from "react";
import { StatusScreen } from "@/components/common/status-screen";
import { Button } from "@/components/ui/button";
import { announce } from "@/lib/announce";
import { RECEIPT_COPY } from "@/lib/receipt/constants";
import { RETRY_LABEL } from "@/lib/site/constants";

type ErrorProps = { error: unknown; retry: () => void };

export default function ReceiptError({ error, retry }: ErrorProps) {
    useEffect(() => {
        announce(RECEIPT_COPY.errorTitle, "assertive");
    }, [error]);

    return (
        <>
            <title>{RECEIPT_COPY.errorTitle}</title>
            <StatusScreen
                title={RECEIPT_COPY.errorTitle}
                body={RECEIPT_COPY.errorBody}
                action={<Button onClick={retry}>{RETRY_LABEL}</Button>}
            />
        </>
    );
}
