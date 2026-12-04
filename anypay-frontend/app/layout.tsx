import "@/styles/globals.css";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import ThemeScript from "@/components/providers/theme-script";
import {
    SITE_DESCRIPTION,
    SITE_NAME,
    TITLE_TEMPLATE,
} from "@/lib/site/constants";
import { cn } from "@/lib/utils/cn";

const sans = Inter({
    subsets: ["latin"],
    axes: ["opsz"],
    variable: "--font-inter",
    display: "swap",
});

const mono = JetBrains_Mono({
    subsets: ["latin"],
    variable: "--font-jetbrains-mono",
    display: "swap",
});

export const metadata: Metadata = {
    title: { default: SITE_NAME, template: TITLE_TEMPLATE },
    description: SITE_DESCRIPTION,
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html
            lang="en"
            className={cn(sans.variable, mono.variable)}
            suppressHydrationWarning
        >
            <head>
                <ThemeScript />
            </head>
            <body>{children}</body>
        </html>
    );
}
