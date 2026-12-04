import type { Metadata } from "next";
import { PagePending } from "@/components/patterns/page-pending";
import { SHELL_PAGES } from "@/lib/shell/constants";

export const metadata: Metadata = { title: SHELL_PAGES.sources.title };

export default function SourcesPage() {
    return <PagePending title={SHELL_PAGES.sources.title} />;
}
