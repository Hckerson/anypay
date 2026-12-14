import { SITE_NAME } from "@/lib/site/constants";
import { cn } from "@/lib/utils/cn";

export function Wordmark({ className }: { className?: string }) {
    return (
        <span className={cn("cn-font-heading text-h4 tracking-(--letter-spacings-heading)", className)}>
            {SITE_NAME}
        </span>
    );
}
