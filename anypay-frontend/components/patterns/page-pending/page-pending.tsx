import {
    BackLink,
    PageHeader,
    PageHeaderHeading,
    PageHeaderRow,
} from "@/components/patterns/page-header";
import { ANALYTICS_ROUTE } from "@/lib/analytics/constants";
import { PAGE_PENDING_COPY } from "@/lib/shell/constants";

export interface PagePendingProps {
    title: string;
}

export function PagePending({ title }: PagePendingProps) {
    return (
        <PageHeader>
            <BackLink href={ANALYTICS_ROUTE}>{PAGE_PENDING_COPY.back}</BackLink>
            <PageHeaderRow>
                <PageHeaderHeading
                    description={PAGE_PENDING_COPY.description}
                    title={title}
                    wrap
                />
            </PageHeaderRow>
        </PageHeader>
    );
}
