import { Skeleton } from "@/components/ui/skeleton";

type TokenOptionSkeletonProps = { rows: number };

export function TokenOptionSkeleton({ rows }: TokenOptionSkeletonProps) {
    return (
        <div aria-hidden="true" className="flex flex-col gap-(--gaps-sm)">
            <Skeleton className="h-4 w-32" />
            {Array.from({ length: rows }, (_, row) => (
                <div
                    key={row}
                    className="min-h-row border-border bg-card flex items-start gap-(--gaps-md) rounded-lg border p-(--paddings-md)"
                >
                    <Skeleton className="size-icon-sm mt-0.5 rounded-full" />
                    <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] gap-x-(--gaps-md) gap-y-(--gaps-xs) md:grid-cols-[minmax(0,1fr)_11rem_9rem_7rem] md:items-center">
                        <div className="flex items-center gap-(--gaps-sm)">
                            <Skeleton className="size-avatar rounded-full" />
                            <div className="flex flex-col gap-1">
                                <Skeleton className="h-4 w-16" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 md:contents">
                            <Skeleton className="h-4 w-16 md:order-4 md:justify-self-end" />
                            <Skeleton className="h-4 w-20 md:order-3 md:justify-self-end" />
                        </div>
                        <Skeleton className="col-span-full h-5 w-32 rounded-full md:order-2 md:col-span-1" />
                    </div>
                </div>
            ))}
        </div>
    );
}
