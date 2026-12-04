import { Link } from "@/components/patterns/link";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { Crumb } from "@/lib/types/app-shell";
import { cn } from "@/lib/utils/cn";
import { Fragment } from "react";

export function AppBreadcrumbs({
    className,
    items,
}: {
    className?: string;
    items: Crumb[];
}) {
    return (
        <Breadcrumb className={cn("min-w-0", className)}>
            <BreadcrumbList className="flex-nowrap">
                {items.map((item, index) => {
                    const last = index === items.length - 1;
                    return (
                        <Fragment key={`${item.label}-${index}`}>
                            <BreadcrumbItem
                                className={cn(
                                    "min-w-0",
                                    last
                                        ? "max-w-full shrink-0"
                                        : "hidden md:inline-flex",
                                )}
                            >
                                {last ? (
                                    <BreadcrumbPage className="truncate">
                                        {item.label}
                                    </BreadcrumbPage>
                                ) : item.href ? (
                                    <BreadcrumbLink
                                        className="truncate"
                                        title={item.label}
                                        render={<Link href={item.href} />}
                                    >
                                        {item.label}
                                    </BreadcrumbLink>
                                ) : (
                                    <span
                                        className="truncate"
                                        title={item.label}
                                    >
                                        {item.label}
                                    </span>
                                )}
                            </BreadcrumbItem>
                            {!last && (
                                <BreadcrumbSeparator className="hidden md:inline-flex" />
                            )}
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}
