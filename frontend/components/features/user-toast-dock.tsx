"use client";

import { AnimatePresence } from "motion/react";
import { UserBarToast } from "@/components/features/user-bar-toast";
import { useBarToast } from "@/lib/hooks/use-bar-toast";
import { USER_DETAIL_TOAST_DOCK } from "@/lib/ui/user-detail";

export function UserToastDock({ reduce }: { reduce: boolean }) {
    const { toast } = useBarToast();
    return (
        <div className={USER_DETAIL_TOAST_DOCK}>
            <AnimatePresence initial={false} mode="popLayout">
                {toast ? <UserBarToast key={toast.id} toast={toast} reduce={reduce} /> : null}
            </AnimatePresence>
            <p role="status" className="sr-only">
                {toast?.text ?? ""}
            </p>
        </div>
    );
}
