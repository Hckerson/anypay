"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { EmptyState, EmptyStateActions, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from "@/components/patterns/empty-state";
import { EmptyStateAction } from "@/components/patterns/empty-state-action";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { DEVL_CARD } from "@/lib/ui/admin-users";
import { cn } from "@/lib/utils/cn";

export function UsersRegionError({ title, message, onRetry }: { title: string; message: string; onRetry?: () => void }) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    return (
        <EmptyState variant="plain" role="alert" className={cn(DEVL_CARD, "px-6 py-10")}>
            <EmptyStateMedia>
                <HugeiconsIcon icon={DEVL_ICONS.close} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
            </EmptyStateMedia>
            <EmptyStateContent>
                <EmptyStateHeader>
                    <EmptyStateTitle>{title}</EmptyStateTitle>
                    <EmptyStateDescription>{message}</EmptyStateDescription>
                </EmptyStateHeader>
                <EmptyStateActions>
                    <EmptyStateAction emphasis="secondary" disabled={pending} onClick={() => startTransition(() => (onRetry ? onRetry() : router.refresh()))}>
                        {USERS_COPY.error.retry}
                    </EmptyStateAction>
                </EmptyStateActions>
            </EmptyStateContent>
        </EmptyState>
    );
}
