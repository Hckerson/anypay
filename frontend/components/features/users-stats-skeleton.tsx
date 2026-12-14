import { Skeleton } from "@/components/ui/skeleton";
import { DEVL_CARD } from "@/lib/ui/admin-users";
import { cn } from "@/lib/utils/cn";

export function UsersStatsSkeleton() {
    return (
        <div aria-hidden="true" className={cn(DEVL_CARD, "grid grid-cols-3 divide-x divide-foreground/8 dark:divide-foreground/6")}>
            {[0, 1, 2].map((tile) => (
                <div key={tile} className="flex min-w-0 flex-col gap-2 p-3 @xl:gap-2.5 @xl:px-4 @xl:py-3.5">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-6 w-14" />
                    <Skeleton className="h-4 w-32 max-w-full" />
                </div>
            ))}
        </div>
    );
}
