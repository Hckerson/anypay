import type { ReactNode } from "react";
import { MainContent } from "@/components/layout/main-content";
import { PublicFooter } from "@/components/layout/public-footer";
import { QueryProvider } from "@/components/providers/query-provider";

export default function PublicLayout({ children }: { children: ReactNode }) {
    return (
        <QueryProvider>
            <MainContent>{children}</MainContent>
            <PublicFooter />
        </QueryProvider>
    );
}
