import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getUser } from "@/lib/dashboard/users";

type UserLayoutProps = {
    children: ReactNode;
    params: Promise<{ id: string }>;
};

export default async function UserLayout({ children, params }: UserLayoutProps) {
    if (!(await getUser((await params).id))) notFound();
    return children;
}
