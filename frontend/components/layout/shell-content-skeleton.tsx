import { Skeleton } from "@/components/patterns/block-state";
import { SHELL_PLACEHOLDER } from "@/lib/shell/constants";
import { LOADING_LABEL } from "@/lib/site/constants";
import { cn } from "@/lib/utils/cn";

export function ShellContentSkeleton() {
    return (
        <div role="status" className="flex flex-1 flex-col gap-8">
            <span className="sr-only">{LOADING_LABEL}</span>
            <div className="flex flex-col gap-2">
                <Skeleton className="h-7 w-40" />
                <Skeleton className="h-4 w-80 max-w-full" />
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
                {SHELL_PLACEHOLDER.stats.map((width) => (
                    <div
                        key={width}
                        className="flex flex-col gap-3 border-t pt-3"
                    >
                        <Skeleton className={cn("h-3.5 rounded-sm", width)} />
                        <Skeleton className="h-9 w-32" />
                    </div>
                ))}
            </div>
            <div className="flex flex-col border-t">
                {SHELL_PLACEHOLDER.rows.map((width, index) => (
                    <div
                        key={index}
                        className="flex items-center gap-4 border-b py-3.5"
                    >
                        <Skeleton className={cn("h-3.5 rounded-sm", width)} />
                        <Skeleton className="ms-auto h-3.5 w-16 rounded-sm" />
                    </div>
                ))}
            </div>
        </div>
    );
}
