import { Link } from "@/components/patterns/link";
import { cn } from "@/lib/utils/cn";
import { IconChevronLeft } from "@tabler/icons-react";
import type { ReactNode } from "react";

export interface BackLinkProps {
    children: ReactNode;
    className?: string;
    href: string;
}

export function BackLink({ children, className, href }: BackLinkProps) {
    return (
        <Link
            href={href}
            className={cn(
                "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex w-fit items-center gap-1 rounded-md text-sm outline-none focus-visible:ring-3 [&_svg]:size-4 [&_svg]:shrink-0",
                className,
            )}
        >
            <IconChevronLeft />
            {children}
        </Link>
    );
}
