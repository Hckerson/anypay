import type { ReactNode } from "react";
import { MAIN_CONTENT_ID } from "@/lib/constants";

export function MainContent({ children }: { children: ReactNode }) {
    return (
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 outline-none">
            {children}
        </main>
    );
}
