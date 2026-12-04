"use client";
import { themeScript } from "@/lib/theme/script";

export default function ThemeScript() {
    return (
        <script
            type={
                typeof window === "undefined" ? "text/javascript" : "text/plain"
            }
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: themeScript }}
        />
    );
}
