import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BrandRow } from "@/components/layout/brand-row";
import { MainContent } from "@/components/layout/main-content";
import { QueryProvider } from "@/components/providers/query-provider";
import { AUTH_BAND, AUTH_CANVAS } from "@/lib/ui/auth-card";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <QueryProvider>
            <MainContent>
                <div className={AUTH_CANVAS}>
                    <div aria-hidden="true" className={AUTH_BAND} />
                    <BrandRow />
                    {children}
                </div>
            </MainContent>
        </QueryProvider>
    );
}
