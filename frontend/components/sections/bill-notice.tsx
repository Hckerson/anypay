"use client";

import { BrokenSeam } from "@/components/illustration/broken-seam";
import {
    EmptyState,
    EmptyStateActions,
    EmptyStateContent,
    EmptyStateDescription,
    EmptyStateHeader,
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
            <BrokenSeam className="mx-auto max-w-56" />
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
