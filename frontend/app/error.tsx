"use client";

import { useEffect } from "react";
import { StatusScreen } from "@/components/common/status-screen";
import { announce } from "@/lib/announce";
import { STATUS_ACTION_CLASS } from "@/lib/site/classes";
import { ERROR_BODY, ERROR_TITLE, RETRY_LABEL } from "@/lib/site/constants";

type ErrorProps = { error: unknown; retry: () => void };

export default function RootError({ error, retry }: ErrorProps) {
    useEffect(() => {
        announce(ERROR_TITLE, "assertive");
    }, [error]);

    return (
        <>
            <title>{ERROR_TITLE}</title>
            <StatusScreen
                title={ERROR_TITLE}
                body={ERROR_BODY}
                action={
                    <button
                        type="button"
                        onClick={retry}
                        className={STATUS_ACTION_CLASS}
                    >
                        {RETRY_LABEL}
                    </button>
                }
            />
        </>
    );
}
