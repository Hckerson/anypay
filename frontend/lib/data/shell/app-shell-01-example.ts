import type { ShellExampleData } from "@/lib/types/app-shell-01";

export const APP_SHELL_1_EXAMPLE: ShellExampleData = {
    breadcrumbs: [{ href: "#", label: "Store" }, { label: "Orders" }],
    notificationCount: 3,
    pathname: "/orders",
    sections: [
        {
            items: [
                { href: "/", icon: "dashboard", title: "Overview" },
                { href: "/analytics", icon: "chartLine", title: "Analytics" },
                { href: "/reports", icon: "report", title: "Reports" },
            ],
        },
        {
            items: [
                {
                    badge: 12,
                    href: "/orders",
                    icon: "shoppingCart",
                    title: "Orders",
                },
                { href: "/products", icon: "package", title: "Products" },
                { href: "/customers", icon: "users", title: "Customers" },
                {
                    badge: "New",
                    href: "/discounts",
                    icon: "tag",
                    title: "Discounts",
                },
            ],
            label: "Store",
        },
    ],
    user: {
        avatar: "/images/avatar-05.webp",
        email: "amara@acme.com",
        name: "Amara Okafor",
    },
    userLinks: [
        { href: "/account", icon: "userCircle", label: "Account" },
        { href: "/billing", icon: "creditCard", label: "Billing" },
    ],
    workspaces: [
        {
            id: "acme",
            logo: "layoutRows",
            name: "Acme Store",
            plan: "Pro plan",
        },
        {
            id: "outlet",
            logo: "waveSine",
            name: "Acme Outlet",
            plan: "Starter plan",
        },
    ],
};
