import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import QueryProvider from "@/components/providers/query-provider";
import { loadShell } from "@/lib/shell/load-shell";
import { SIDEBAR_COOKIE_NAME } from "@/lib/sidebar/constants";

export default async function DashboardLayout({
    children,
}: {
    children: ReactNode;
}) {
    const [cookieStore, data] = await Promise.all([cookies(), loadShell()]);
    const defaultOpen = cookieStore.get(SIDEBAR_COOKIE_NAME)?.value !== "false";

    return (
        <QueryProvider>
            <DashboardShell data={data} defaultOpen={defaultOpen}>
                {children}
            </DashboardShell>
        </QueryProvider>
    );
}
