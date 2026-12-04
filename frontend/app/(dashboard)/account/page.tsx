import type { Metadata } from "next";
import { PagePending } from "@/components/patterns/page-pending";
import { SHELL_PAGES } from "@/lib/shell/constants";

export const metadata: Metadata = { title: SHELL_PAGES.account.title };

export default function AccountPage() {
    return <PagePending title={SHELL_PAGES.account.title} />;
}
