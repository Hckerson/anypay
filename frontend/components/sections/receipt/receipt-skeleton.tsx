import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const FACT_ROWS = 4;

export function ReceiptSkeleton() {
    return (
        <div aria-hidden className="flex flex-col gap-lg">
            <Card>
                <CardContent className="gap-lg">
                    <div className="flex items-center justify-between gap-sm">
                        <Skeleton className="h-6 w-24 rounded-full" />
                        <Skeleton className="h-6 w-36 rounded-full" />
                    </div>
                    <div className="flex flex-col gap-xs">
                        <Skeleton className="h-(--line-heights-label) w-20" />
                        <Skeleton className="h-(--line-heights-h1) w-64 max-w-full" />
                        <Skeleton className="h-(--line-heights-sm) w-32" />
                    </div>
                    <div className="flex flex-col">
                        {Array.from({ length: FACT_ROWS }, (_, row) => (
                            <div
                                key={row}
                                className="flex min-h-touch-min items-center justify-between gap-md"
                            >
                                <Skeleton className="h-(--line-heights-caption) w-20" />
                                <Skeleton className="h-(--line-heights-sm) w-32" />
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
            <Card size="sm">
                <CardContent className="gap-sm">
                    <Skeleton className="h-(--line-heights-sm) w-24" />
                    <Skeleton className="h-control-md w-full" />
                    <Skeleton className="h-control-lg w-full" />
                </CardContent>
            </Card>
        </div>
    );
}
