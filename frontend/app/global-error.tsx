"use client";

import "@/styles/globals.css";
import { MainContent } from "@/components/layout/main-content";
import { SkipLink } from "@/components/layout/skip-link";
import { BillNotice } from "@/components/sections/bill-notice";
import { HOME_ROUTE } from "@/lib/constants";
import { useDarkTheme } from "@/lib/hooks/use-dark-theme";
import { ERROR_BODY, ERROR_TITLE, HOME_LABEL, RETRY_LABEL, siteTitle } from "@/lib/site/constants";
import { plexMono, plexSans } from "@/lib/site/fonts";
import { DARK_CLASS } from "@/lib/theme/constants";
import { SITE_NOTICE_FRAME } from "@/lib/ui/site-notice";
import { cn } from "@/lib/utils/cn";

export default function GlobalError({ unstable_retry: retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
    const dark = useDarkTheme();
    return (
        <html lang="en" suppressHydrationWarning className={cn(plexSans.variable, plexMono.variable, dark && DARK_CLASS)}>
            <body className="flex min-h-dvh flex-col">
                <title>{siteTitle(ERROR_TITLE)}</title>
                <SkipLink />
                <MainContent className={SITE_NOTICE_FRAME}>
                    <BillNotice title={ERROR_TITLE} body={ERROR_BODY} action={RETRY_LABEL} onAction={retry} secondary={{ label: HOME_LABEL, href: HOME_ROUTE }} />
                </MainContent>
            </body>
        </html>
    );
}
