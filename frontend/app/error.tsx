"use client";

import { MainContent } from "@/components/layout/main-content";
import { PublicFooter } from "@/components/layout/public-footer";
import { BillNotice } from "@/components/sections/bill-notice";
import { HOME_ROUTE } from "@/lib/constants";
import { ERROR_BODY, ERROR_TITLE, HOME_LABEL, RETRY_LABEL, siteTitle } from "@/lib/site/constants";
import { SITE_NOTICE_FRAME } from "@/lib/ui/site-notice";

export default function RootError({ unstable_retry: retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
    return (
        <>
            <title>{siteTitle(ERROR_TITLE)}</title>
            <MainContent className={SITE_NOTICE_FRAME}>
                <BillNotice title={ERROR_TITLE} body={ERROR_BODY} action={RETRY_LABEL} onAction={retry} secondary={{ label: HOME_LABEL, href: HOME_ROUTE }} />
            </MainContent>
            <PublicFooter />
        </>
    );
}
