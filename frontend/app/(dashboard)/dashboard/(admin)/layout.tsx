import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getSession } from "@/lib/utils/session";

export default async function AdminLayout({ children }: { children: ReactNode }) {
    const session = await getSession();
    if (session?.role !== "ADMIN") notFound();
    return children;
}
