import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function BillSkeleton() {
    return (
        <Card aria-hidden>
            <CardContent className="gap-lg">
                <div className="flex items-center justify-between gap-sm">
                    <Skeleton className="h-6 w-32 rounded-full" />
                    <Skeleton className="h-6 w-36 rounded-full" />
                </div>
                <div className="flex flex-col gap-xs">
                    <Skeleton className="h-(--line-heights-label) w-24" />
                    <Skeleton className="h-(--line-heights-h1) w-64 max-w-full" />
                    <Skeleton className="h-(--line-heights-sm) w-28" />
                </div>
                <div className="flex flex-col gap-xs">
                    <Skeleton className="h-icon-sm w-full" />
                    <Skeleton className="h-(--line-heights-caption) w-40" />
                </div>
                <div className="flex flex-col gap-sm">
                    <Skeleton className="min-h-touch-min w-full" />
                    <Skeleton className="h-(--line-heights-base) w-full" />
                </div>
            </CardContent>
        </Card>
    );
}
