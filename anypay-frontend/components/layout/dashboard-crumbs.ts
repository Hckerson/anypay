import { isActiveHref } from "@/components/layout/app-shell";
import { ANALYTICS_ROUTE } from "@/lib/analytics/constants";
import { SHELL_PAGES } from "@/lib/shell/constants";
import type { Crumb } from "@/lib/types/app-shell";

export const dashboardCrumbs = (pathname: string, root: string): Crumb[] => {
    const page = Object.values(SHELL_PAGES).find((item) =>
        isActiveHref(item.href, pathname),
    );
    return page
        ? [{ href: ANALYTICS_ROUTE, label: root }, { label: page.title }]
        : [{ label: root }];
};
