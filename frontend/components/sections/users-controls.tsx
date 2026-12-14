"use client";

import { UserFilterChips } from "@/components/features/user-filter-chips";
import { UserFilterMenu } from "@/components/features/user-filter-menu";
import { UserSearch } from "@/components/features/user-search";
import { UserStatusTabs } from "@/components/features/user-status-tabs";
import type { UsersQuery, UsersStatusTab } from "@/lib/types/users";

type UsersControlsProps = {
    query: UsersQuery;
    counts: Record<UsersStatusTab, number> | null;
    reduce: boolean;
    onNavigate: (href: string, mode?: "push" | "replace") => void;
};

export function UsersControls({ query, counts, reduce, onNavigate }: UsersControlsProps) {
    return (
        <>
            <div className="flex flex-col gap-3 @4xl:flex-row @4xl:items-center">
                <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] @3xl:-mx-6 @3xl:px-6 @4xl:mx-0 @4xl:px-0">
                    <UserStatusTabs query={query} counts={counts} reduce={reduce} onNavigate={onNavigate} />
                </div>
                <div className="flex gap-2 @4xl:ms-auto">
                    <UserSearch query={query} onNavigate={onNavigate} />
                    <UserFilterMenu query={query} reduce={reduce} onNavigate={onNavigate} />
                </div>
            </div>
            <UserFilterChips query={query} onNavigate={onNavigate} />
        </>
    );
}
