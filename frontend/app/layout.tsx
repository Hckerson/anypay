import "@/styles/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Announcer } from "@/components/common/announcer";
import { RouteFocus } from "@/components/layout/route-focus";
import { SampleDataBadge } from "@/components/layout/sample-data-badge";
import { SkipLink } from "@/components/layout/skip-link";
import { SITE_URL } from "@/lib/constants";
import {
    SITE_DESCRIPTION,
    SITE_NAME,
    TITLE_TEMPLATE,
} from "@/lib/site/constants";
import { plexMono, plexSans } from "@/lib/site/fonts";
import { themeScript } from "@/lib/theme/script";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: { default: SITE_NAME, template: TITLE_TEMPLATE },
    description: SITE_DESCRIPTION,
    openGraph: { siteName: SITE_NAME, type: "website" },
    twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={cn(plexSans.variable, plexMono.variable)}
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="flex min-h-dvh flex-col">
                <SkipLink />
                {children}
                <RouteFocus />
                <Announcer />
                <SampleDataBadge />
            </body>
        </html>
    );
}
