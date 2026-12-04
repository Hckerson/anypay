import { cn } from "@/lib/utils/cn";
import { IconLoader2 } from "@tabler/icons-react";

export function BlockBusyIndicator({
    className,
    label = "Updating",
}: {
    className?: string;
    label?: string;
}) {
    return (
        <span
            aria-hidden
            className={cn(
                "text-muted-foreground inline-flex items-center gap-1.5 text-xs",
                className,
            )}
        >
            <IconLoader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
            {label}
        </span>
    );
}
