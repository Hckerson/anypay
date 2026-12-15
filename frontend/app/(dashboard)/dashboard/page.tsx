import { redirect } from "next/navigation";
import { HOME_ROUTE } from "@/lib/constants";
import { ROLE_HOME } from "@/lib/dashboard/constants";
import { getSession } from "@/lib/utils/session";

export default async function DashboardEntry() {
    const session = await getSession();
    if (!session) redirect(HOME_ROUTE);
    redirect(ROLE_HOME[session.role]);
}
