import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UserDetail } from "@/components/sections/user-detail";
import { USER_DETAIL_COPY } from "@/lib/dashboard/user-detail-copy";
import { getUser } from "@/lib/dashboard/users";
import { USERS_FRAME, USERS_FRAME_OUTER } from "@/lib/ui/admin-users";
import { userLabel } from "@/lib/users/format";
import { parseUsersQuery, usersHref, type SearchParams } from "@/lib/users/query";
import { getSession } from "@/lib/utils/session";

type UserPageProps = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

const ROBOTS = { index: false, follow: false } as const;

export async function generateMetadata({ params }: UserPageProps): Promise<Metadata> {
    const found = await getUser((await params).id);
    const title = found?.ok ? USER_DETAIL_COPY.metaTitle(userLabel(found.data)) : USER_DETAIL_COPY.title;
    return { title, description: USER_DETAIL_COPY.metaDescription, robots: ROBOTS };
}

export default async function UserPage({ params, searchParams }: UserPageProps) {
    const [{ id }, search, session] = await Promise.all([params, searchParams, getSession()]);
    const found = await getUser(id);
    if (!found) notFound();
    if (!found.ok) throw new Error(found.message);
    return (
        <div className={USERS_FRAME_OUTER}>
            <div className={USERS_FRAME}>
                <UserDetail user={found.data} self={session?.sub === id} back={usersHref(parseUsersQuery(search))} />
            </div>
        </div>
    );
}
