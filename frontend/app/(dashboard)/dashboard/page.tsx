import { redirect } from "next/navigation";
import { NEXT_PARAM } from "@/lib/auth/constants";
import { LOGIN_ROUTE } from "@/lib/constants";
import { DASHBOARD_ROUTE, ROLE_HOME } from "@/lib/dashboard/constants";
import { getSession } from "@/lib/utils/session";

export default async function DashboardEntry() {
    const session = await getSession();
    if (!session) redirect(`${LOGIN_ROUTE}?${NEXT_PARAM}=${DASHBOARD_ROUTE}`);
    redirect(ROLE_HOME[session.role]);
}
