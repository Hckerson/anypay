"use client";

import { useEffect } from "react";
import { StatusScreen } from "@/components/common/status-screen";
import { Button } from "@/components/ui/button";
import { announce } from "@/lib/announce";
import { BILL_ERROR } from "@/lib/pay/pay-copy";
import { RETRY_LABEL } from "@/lib/site/constants";

type ErrorProps = { error: unknown; retry: () => void };

export default function PayError({ error, retry }: ErrorProps) {
    useEffect(() => {
        announce(BILL_ERROR.title, "assertive");
    }, [error]);

    return (
        <>
            <title>{BILL_ERROR.title}</title>
            <StatusScreen
                title={BILL_ERROR.title}
                body={BILL_ERROR.body}
                action={<Button onClick={retry}>{RETRY_LABEL}</Button>}
            />
        </>
    );
}
