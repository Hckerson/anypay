import type { PageHeaderFact } from "@/lib/types/page-header";
import { cn } from "@/lib/utils/cn";

export interface PageHeaderFactsProps {
    className?: string;
    items: PageHeaderFact[];
}

export function PageHeaderFacts({ className, items }: PageHeaderFactsProps) {
    return (
        <dl
            className={cn(
                "grid gap-x-6 gap-y-4 border-t pt-4 @2xl/page-header:flex @2xl/page-header:gap-x-12",
                items.length === 3 ? "grid-cols-3" : "grid-cols-2",
                className,
            )}
        >
            {items.map((item) => (
                <div key={item.label} className="flex min-w-0 flex-col gap-1">
                    <dt className="text-muted-foreground text-sm">
                        {item.label}
                    </dt>
                    <dd className="text-2xl font-light tracking-tight tabular-nums">
                        {item.value}
                    </dd>
                    {item.detail && (
                        <dd className="text-muted-foreground text-xs text-pretty">
                            {item.detail}
                        </dd>
                    )}
                </div>
            ))}
        </dl>
    );
}
