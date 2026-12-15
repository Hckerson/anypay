import type { ComponentProps } from "react";
import { MAIN_CONTENT_ID } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

export function MainContent({ children, className, ...props }: ComponentProps<"main">) {
    return (
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className={cn("flex-1 outline-none", className)} {...props}>
            {children}
        </main>
    );
}
