import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MainContent } from "@/components/layout/main-content";
import { QueryProvider } from "@/components/providers/query-provider";
import { shortAddress } from "@/lib/address";
import { HOME_ROUTE } from "@/lib/constants";
import { getUserCount } from "@/lib/dashboard/server";
import { DASHBOARD_MAIN } from "@/lib/ui/dashboard-shell";
import { getCurrentUser } from "@/lib/utils/current-user";
import { getSession } from "@/lib/utils/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
    const session = await getSession();
    if (!session) redirect(HOME_ROUTE);
    const [me, userCount] = await Promise.all([
        getCurrentUser(),
        session.role === "ADMIN" ? getUserCount() : undefined,
    ]);
    const contact = session.email ?? (session.walletAddress ? shortAddress(session.walletAddress) : "");
    return (
        <QueryProvider>
            <DashboardHeader
                name={me.ok ? me.data.fullName : contact}
                email={contact}
                role={session.role}
                userCount={userCount}
            />
            <MainContent className={DASHBOARD_MAIN} data-surface="dashboard">{children}</MainContent>
        </QueryProvider>
    );
}
