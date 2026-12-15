import { Skeleton } from "@/components/ui/skeleton";
import { DEVL_CARD } from "@/lib/ui/admin-users";
import { USER_DETAIL_COLUMN, USER_DETAIL_GRID, USER_DETAIL_HEAD, USER_DETAIL_RAIL } from "@/lib/ui/user-detail";
import { cn } from "@/lib/utils/cn";

const FACT_ROWS = [0, 1, 2, 3, 4, 5, 6, 7];

const ACTIVITY_ROWS = [0, 1, 2, 3];

export function UserDetailSkeleton() {
    return (
        <div aria-hidden="true" className="flex flex-col gap-5">
            <Skeleton className="h-5 w-20" />
            <div className={USER_DETAIL_HEAD}>
                <div className="flex items-center gap-4">
                    <Skeleton className="size-14 rounded-full" />
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-6 w-44" />
                        <Skeleton className="h-4 w-56 max-w-full" />
                        <Skeleton className="h-5 w-32" />
                    </div>
                </div>
                <Skeleton className="h-9 w-full @3xl:w-80" />
            </div>
            <div className={USER_DETAIL_GRID}>
                <div className={USER_DETAIL_COLUMN}>
                    <div className={cn(DEVL_CARD, "grid grid-cols-2 gap-x-4 gap-y-4 p-4")}>
                        {FACT_ROWS.map((row) => (
                            <div key={row} className="flex flex-col gap-1.5">
                                <Skeleton className="h-3.5 w-16" />
                                <Skeleton className="h-4 w-28 max-w-full" />
                            </div>
                        ))}
                    </div>
                    <Skeleton className="h-32 w-full rounded-card" />
                </div>
                <div className={USER_DETAIL_RAIL}>
                    {ACTIVITY_ROWS.map((row) => (
                        <div key={row} className="flex gap-3">
                            <Skeleton className="size-7 shrink-0 rounded-full" />
                            <div className="flex flex-1 flex-col gap-1.5 pt-1">
                                <Skeleton className="h-4 w-4/5" />
                                <Skeleton className="h-3.5 w-16" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
