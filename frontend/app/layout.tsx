import "@/styles/globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Announcer } from "@/components/common/announcer";
import { OfflineNotice } from "@/components/common/offline-notice";
import { SkipLink } from "@/components/common/skip-link";
import { QueryProvider } from "@/components/providers/query-provider";
import { ToastProvider } from "@/components/ui/toast";
import {
    SITE_DESCRIPTION,
    SITE_NAME,
    TITLE_TEMPLATE,
} from "@/lib/site/constants";
import { FONT_VARIABLES } from "@/lib/theme/fonts";
import { themeScript } from "@/lib/theme/script";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: { template: TITLE_TEMPLATE, default: SITE_NAME },
    description: SITE_DESCRIPTION,
    applicationName: SITE_NAME,
};

export const viewport: Viewport = {
    colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" className={FONT_VARIABLES} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="bg-background font-body text-text antialiased">
                <SkipLink />
                <ToastProvider>
                    <QueryProvider>{children}</QueryProvider>
                </ToastProvider>
                <OfflineNotice />
                <Announcer />
            </body>
        </html>
    );
}
