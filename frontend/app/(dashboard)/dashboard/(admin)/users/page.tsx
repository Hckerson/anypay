import type { Metadata } from "next";
import { Suspense } from "react";
import { UsersConsoleSkeleton } from "@/components/features/users-console-skeleton";
import { UsersStatsSkeleton } from "@/components/features/users-stats-skeleton";
import { UsersRegion } from "@/components/sections/users-region";
import { UsersStats } from "@/components/sections/users-stats";
import { UsersTitle } from "@/components/sections/users-title";
import { USERS_COPY } from "@/lib/dashboard/constants";
import { USERS_FRAME, USERS_FRAME_OUTER } from "@/lib/ui/admin-users";
import { parseUsersQuery, type SearchParams } from "@/lib/users/query";

export const metadata: Metadata = { title: USERS_COPY.title, description: USERS_COPY.metaDescription };

export default async function UsersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const query = parseUsersQuery(await searchParams);
    return (
        <div className={USERS_FRAME_OUTER}>
            <div className={USERS_FRAME}>
                <UsersTitle />
                <Suspense fallback={<UsersStatsSkeleton />}>
                    <UsersStats query={query} />
                </Suspense>
                <Suspense fallback={<UsersConsoleSkeleton />}>
                    <UsersRegion query={query} />
                </Suspense>
            </div>
        </div>
    );
}
