import type { ReactNode } from "react";
import { MAIN_CONTENT_ID } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

export function MainContent({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className={cn("flex-1 outline-none", className)}>
            {children}
        </main>
    );
}
