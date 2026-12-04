import type { Metadata } from "next";
import { PagePending } from "@/components/patterns/page-pending";
import { SHELL_PAGES } from "@/lib/shell/constants";

export const metadata: Metadata = { title: SHELL_PAGES.pages.title };

export default function PagesPage() {
    return <PagePending title={SHELL_PAGES.pages.title} />;
}
