import type { ReactNode } from "react";
import { DESIGN_GROUP, DESIGN_GROUP_TITLE } from "@/lib/ui/design-page";

export function DesignGroup({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className={DESIGN_GROUP}>
            <h3 className={DESIGN_GROUP_TITLE}>{title}</h3>
            {children}
        </div>
    );
}
