"use client";

import { Settings01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { AccountMenu } from "@/components/layout/account-menu";
import { LOGIN_ROUTE } from "@/lib/constants";
import { SETTINGS_LABEL, SETTINGS_ROUTE } from "@/lib/dashboard/constants";
import { useLogout } from "@/lib/hooks/use-logout";

export function DashboardAccountMenu({ name, email }: { name: string; email?: string }) {
    const router = useRouter();
    const logout = useLogout();
    const signOut = () =>
        logout.mutate(undefined, {
            onSuccess: () => {
                router.replace(LOGIN_ROUTE);
                router.refresh();
            },
        });
    const items = [
        {
            label: SETTINGS_LABEL,
            icon: <HugeiconsIcon icon={Settings01Icon} strokeWidth={1.8} />,
            onSelect: () => router.push(SETTINGS_ROUTE),
        },
    ];
    return <AccountMenu name={name} email={email} items={items} onSignOut={signOut} />;
}
