"use client";

import { Invoice01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    EmptyState,
    EmptyStateActions,
    EmptyStateContent,
    EmptyStateDescription,
    EmptyStateHeader,
    EmptyStateMedia,
    EmptyStateTitle,
} from "@/components/patterns/empty-state";
import { EmptyStateAction } from "@/components/patterns/empty-state-action";

type BillNoticeProps = {
    title: string;
    body: string;
    action: string;
} & ({ href: string; onAction?: undefined } | { href?: undefined; onAction: () => void });

export function BillNotice({ title, body, action, href, onAction }: BillNoticeProps) {
    return (
        <EmptyState variant="card" role="alert">
            <EmptyStateMedia>
                <HugeiconsIcon icon={Invoice01Icon} aria-hidden />
            </EmptyStateMedia>
            <EmptyStateContent>
                <EmptyStateHeader>
                    <EmptyStateTitle>{title}</EmptyStateTitle>
                    <EmptyStateDescription>{body}</EmptyStateDescription>
                </EmptyStateHeader>
                <EmptyStateActions>
                    {href === undefined ? (
                        <EmptyStateAction onClick={onAction}>{action}</EmptyStateAction>
                    ) : (
                        <EmptyStateAction href={href}>{action}</EmptyStateAction>
                    )}
                </EmptyStateActions>
            </EmptyStateContent>
        </EmptyState>
    );
}
