import type { ReactNode } from "react";
import { ConnectionNotice } from "@/components/features/connection-notice";
import { MainContent } from "@/components/layout/main-content";
import { PublicFooter } from "@/components/layout/public-footer";
import { QueryProvider } from "@/components/providers/query-provider";

export default function PublicLayout({ children }: { children: ReactNode }) {
    return (
        <QueryProvider>
            <MainContent>{children}</MainContent>
            <PublicFooter />
            <ConnectionNotice />
        </QueryProvider>
    );
}
