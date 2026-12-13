"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { EmptyState, EmptyStateActions, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from "@/components/patterns/empty-state";
import { EmptyStateAction } from "@/components/patterns/empty-state-action";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UsersQuery } from "@/lib/types/users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { emptyKind, pageHref, usersHref } from "@/lib/users/query";

type UsersEmptyProps = { query: UsersQuery; total: number; onNavigate: (href: string) => void; onCreate: () => void };

export function UsersEmpty({ query, total, onNavigate, onCreate }: UsersEmptyProps) {
    const copy = USERS_COPY.empty;
    const kind = emptyKind(query, total);
    const title = { search: copy.search(query.q), suspended: copy.suspended, filters: copy.filters, none: copy.none, pastEnd: copy.pastEnd }[kind];
    const hint = { search: copy.searchHint, suspended: copy.filtersHint, filters: copy.filtersHint, none: copy.noneHint, pastEnd: copy.pastEndHint }[kind];
    const action =
        kind === "none" ? (
            <EmptyStateAction onClick={onCreate}>{USERS_COPY.create}</EmptyStateAction>
        ) : kind === "pastEnd" ? (
            <EmptyStateAction emphasis="secondary" onClick={() => onNavigate(pageHref(query, 1))}>
                {copy.backToStart}
            </EmptyStateAction>
        ) : (
            <EmptyStateAction emphasis="secondary" onClick={() => onNavigate(usersHref({ ...query, q: "", roles: [], status: undefined, noTwoFactor: false, offset: 0 }))}>
                {copy.showEveryone}
            </EmptyStateAction>
        );
    return (
        <EmptyState variant="plain" className="px-6 py-14">
            <EmptyStateMedia>
                <HugeiconsIcon icon={kind === "search" ? DEVL_ICONS.search : kind === "none" ? DEVL_ICONS.userAdd : DEVL_ICONS.filter} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
            </EmptyStateMedia>
            <EmptyStateContent>
                <EmptyStateHeader>
                    <EmptyStateTitle>{title}</EmptyStateTitle>
                    <EmptyStateDescription>{hint}</EmptyStateDescription>
                </EmptyStateHeader>
                <EmptyStateActions>{action}</EmptyStateActions>
            </EmptyStateContent>
        </EmptyState>
    );
}
