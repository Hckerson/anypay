import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MainContent } from "@/components/layout/main-content";
import { QueryProvider } from "@/components/providers/query-provider";
import { AUTH_CANVAS } from "@/lib/ui/auth-card";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <QueryProvider>
            <MainContent>
                <div className={AUTH_CANVAS}>{children}</div>
            </MainContent>
        </QueryProvider>
    );
}
