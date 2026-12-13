import { Skeleton } from "@/components/ui/skeleton";
import { DEVL_CARD, USERS_SKELETON_ROWS } from "@/lib/ui/admin-users";
import { cn } from "@/lib/utils/cn";

export function UsersConsoleSkeleton() {
    return (
        <div aria-hidden="true" className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 @4xl:flex-row @4xl:items-center">
                <Skeleton className="h-9 w-80 max-w-full rounded-lg" />
                <div className="flex gap-2 @4xl:ms-auto">
                    <Skeleton className="h-9 flex-1 rounded-full @4xl:w-60 @4xl:flex-none" />
                    <Skeleton className="h-9 w-9 rounded-full @md:w-24" />
                </div>
            </div>
            <div className={cn(DEVL_CARD, "divide-y divide-foreground/8 dark:divide-foreground/6")}>
                <div className="h-9 bg-muted/30" />
                {Array.from({ length: USERS_SKELETON_ROWS }, (_, row) => (
                    <div key={row} className="flex items-center gap-3 px-4 py-3 @3xl:py-2.5">
                        <Skeleton className="size-4 rounded-md" />
                        <Skeleton className="size-8 rounded-full" />
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <Skeleton className="h-4 w-36 max-w-full" />
                            <Skeleton className="h-3 w-48 max-w-full" />
                        </div>
                        <Skeleton className="h-6 w-16 rounded-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}
