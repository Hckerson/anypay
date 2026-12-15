import type { Metadata } from "next";
import { MainContent } from "@/components/layout/main-content";
import { PublicFooter } from "@/components/layout/public-footer";
import { BillNotice } from "@/components/sections/bill-notice";
import { HOME_ROUTE } from "@/lib/constants";
import { HOME_LABEL, NOT_FOUND_BODY, NOT_FOUND_TITLE } from "@/lib/site/constants";
import { SITE_NOTICE_FRAME } from "@/lib/ui/site-notice";

export const metadata: Metadata = { title: NOT_FOUND_TITLE, robots: { index: false, follow: false } };

export default function NotFound() {
    return (
        <>
            <MainContent className={SITE_NOTICE_FRAME}>
                <BillNotice title={NOT_FOUND_TITLE} body={NOT_FOUND_BODY} action={HOME_LABEL} href={HOME_ROUTE} />
            </MainContent>
            <PublicFooter />
        </>
    );
}
