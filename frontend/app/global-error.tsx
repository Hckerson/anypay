"use client";

import "@/styles/globals.css";
import { useSyncExternalStore } from "react";
import { StatusScreen } from "@/components/common/status-screen";
import { DARK_CLASS } from "@/lib/theme/constants";
import { FONT_VARIABLES } from "@/lib/theme/fonts";
import { readDark, readServerDark, subscribeDark } from "@/lib/theme/resolved";
import { cn } from "@/lib/utils/cn";
import { STATUS_ACTION_CLASS } from "@/lib/site/classes";
import {
    ERROR_TITLE,
    GLOBAL_ERROR_BODY,
    RETRY_LABEL,
    SITE_NAME,
} from "@/lib/site/constants";

type GlobalErrorProps = { error: unknown; retry: () => void };

export default function GlobalError({ retry }: GlobalErrorProps) {
    const dark = useSyncExternalStore(subscribeDark, readDark, readServerDark);

    return (
        <html lang="en" className={cn(FONT_VARIABLES, dark && DARK_CLASS)}>
            <body className="bg-background font-body text-text antialiased">
                <title>{`${ERROR_TITLE} · ${SITE_NAME}`}</title>
                <StatusScreen
                    title={ERROR_TITLE}
                    body={GLOBAL_ERROR_BODY}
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
            </body>
        </html>
    );
}
