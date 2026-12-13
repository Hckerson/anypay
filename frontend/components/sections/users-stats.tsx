import { UserStatBand } from "@/components/features/user-stat-band";
import { UsersRegionError } from "@/components/features/users-region-error";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { getUsersStats } from "@/lib/dashboard/users";
import type { UsersQuery } from "@/lib/types/users";

export async function UsersStats({ query }: { query: UsersQuery }) {
    const stats = await getUsersStats();
    if (!stats.ok) return <UsersRegionError title={USERS_COPY.error.stats} message={stats.message} />;
    return <UserStatBand stats={stats.data} query={query} />;
}
