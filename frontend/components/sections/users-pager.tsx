"use client";

import { Pagination } from "@/components/patterns/pagination";
import type { UsersQuery } from "@/lib/types/users";
import { currentPage, pageCount, pageHref } from "@/lib/users/query";

export function UsersPager({ query, total }: { query: UsersQuery; total: number }) {
    const count = pageCount(total, query.limit);
    if (count <= 1) return null;
    const page = currentPage(query.offset, query.limit);
    const hrefFor = (n: number) => pageHref(query, n);
    return (
        <div className="flex justify-center">
            <Pagination className="hidden @xl:flex" count={count} page={page} hrefFor={hrefFor} />
            <Pagination className="@xl:hidden" count={count} page={page} hrefFor={hrefFor} variant="compact" />
        </div>
    );
}
