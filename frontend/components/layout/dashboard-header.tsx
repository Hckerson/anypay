import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { DashboardAccountMenu } from "@/components/layout/dashboard-account-menu";
import { DashboardCrumbs } from "@/components/layout/dashboard-crumbs";
import { DashboardSearch } from "@/components/layout/dashboard-search";
import { DashboardTabs } from "@/components/layout/dashboard-tabs";
import { NotificationsBell } from "@/components/layout/notifications-bell";
import { HOME_LINK_LABEL } from "@/lib/brand/constants";
import { HOME_ROUTE } from "@/lib/constants";
import { ADMIN_TABS, MEMBER_TABS, ROLE_HOME, ROLE_LABELS, USERS_ROUTE } from "@/lib/dashboard/constants";

type DashboardHeaderProps = {
    name: string;
    email: string;
    role: keyof typeof ROLE_LABELS;
    userCount?: number;
};

export function DashboardHeader({ name, email, role, userCount }: DashboardHeaderProps) {
    const tabs =
        role === "ADMIN"
            ? ADMIN_TABS.map((tab) => (tab.href === USERS_ROUTE ? { ...tab, count: userCount } : tab))
            : MEMBER_TABS;
    return (
        <header className="@container border-b border-foreground/8 bg-background-alt supports-backdrop-filter:bg-background-alt/92 supports-backdrop-filter:backdrop-blur-md">
            <div className="flex h-15 items-center gap-2.5 px-5 @max-bar-narrow:gap-1.5 @max-bar-narrow:px-3">
                <Link href={HOME_ROUTE} className="grid size-7.5 shrink-0 place-items-center rounded-lg bg-linear-135 from-tile-from to-tile-to text-tile-glyph shadow-tile">
                    <Mark tone="mono" label={HOME_LINK_LABEL} className="size-4" />
                </Link>
                <DashboardCrumbs name={name} home={ROLE_HOME[role]} tabs={tabs} role={ROLE_LABELS[role]} />
                <span className="flex-1" />
                <DashboardSearch tabs={tabs} />
                <NotificationsBell role={role} />
                <DashboardAccountMenu name={name} email={email} />
            </div>
            <DashboardTabs tabs={tabs} />
        </header>
    );
}
