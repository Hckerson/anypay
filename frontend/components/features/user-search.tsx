"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { useDebouncedSearch } from "@/lib/hooks/use-debounced-search";
import type { UsersQuery } from "@/lib/types/users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { USERS_SEARCH_DEBOUNCE_MS } from "@/lib/users/constants";
import { filterHref } from "@/lib/users/query";

type UserSearchProps = { query: UsersQuery; onNavigate: (href: string, mode: "replace") => void };

export function UserSearch({ query, onNavigate }: UserSearchProps) {
    const { search, setSearch, debouncedSearch } = useDebouncedSearch(query.q, USERS_SEARCH_DEBOUNCE_MS);
    const latest = useRef(query);
    const [seenQ, setSeenQ] = useState(query.q);

    if (seenQ !== query.q) {
        setSeenQ(query.q);
        if (query.q !== search.trim()) setSearch(query.q);
    }

    useEffect(() => {
        latest.current = query;
    }, [query]);

    useEffect(() => {
        const trimmed = debouncedSearch.trim();
        if (trimmed !== latest.current.q) onNavigate(filterHref(latest.current, { q: trimmed }), "replace");
    }, [debouncedSearch, onNavigate]);

    return (
        <search className="min-w-0 flex-1 @4xl:w-60 @4xl:flex-none">
            <Input
                type="search"
                size="sm"
                aria-label={USERS_COPY.search.label}
                placeholder={USERS_COPY.search.placeholder}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                startAddon={<HugeiconsIcon icon={DEVL_ICONS.search} strokeWidth={DEVL_ICON_STROKE} />}
                className="w-full"
            />
        </search>
    );
}
