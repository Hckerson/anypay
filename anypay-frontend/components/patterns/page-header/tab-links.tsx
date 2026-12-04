"use client";

import { Link } from "@/components/patterns/link";
import { ActionsMenu } from "@/components/patterns/page-header/actions-menu";
import { tabClasses } from "@/components/patterns/page-header/tab-classes";
import { useHiddenRailItems } from "@/components/patterns/page-header/use-hidden-rail-items";
import { renderTag, Tag } from "@/components/patterns/tag";
import { formatNumber } from "@/lib/format";
import type { PageTab } from "@/lib/types/page-header";
import { cn } from "@/lib/utils/cn";
import { isValidElement } from "react";

export interface TabLinksProps {
    className?: string;
    isActive?: (href: string) => boolean;
    items: PageTab[];
    pathname: string;
    variant?: "line" | "pill";
}

function hiddenCount(hidden: PageTab[]) {
    const tones = hidden.map((item) =>
        isValidElement<{ tone?: string }>(item.badge)
            ? item.badge.props.tone
            : undefined,
    );
    const tone = tones.includes("bad")
        ? "bad"
        : tones.includes("warning")
          ? "warning"
          : undefined;
    return tone ? (
        <Tag tone={tone}>{formatNumber(hidden.length)}</Tag>
    ) : (
        hidden.length
    );
}

export function TabLinks({
    className,
    isActive,
    items,
    pathname,
    variant = "line",
}: TabLinksProps) {
    const active = (href: string) =>
        isActive ? isActive(href) : href === pathname;
    const activeHref = items.find((item) => active(item.href))?.href;
    const [rail, hiddenHrefs] = useHiddenRailItems<HTMLDivElement>(
        activeHref,
        items,
    );
    const hidden = items.filter((item) => hiddenHrefs.includes(item.href));

    return (
        <div
            ref={rail}
            className={cn(
                "relative flex min-w-0 gap-1 overflow-hidden",
                variant === "line" && "-mb-px",
                className,
            )}
        >
            {items.map((item) => (
                <Link
                    key={item.href}
                    id={item.id}
                    href={item.href}
                    aria-current={item.href === pathname ? "page" : undefined}
                    data-active={active(item.href) || undefined}
                    data-rail="item"
                    data-rail-id={item.href}
                    className={cn(
                        tabClasses[variant],
                        hiddenHrefs.includes(item.href) && "invisible absolute",
                    )}
                >
                    {item.icon}
                    {item.title}
                    {item.indicator}
                    {item.badge !== undefined && renderTag(item.badge)}
                </Link>
            ))}
            {hidden.length > 0 && (
                <div
                    data-rail="more"
                    className="text-muted-foreground flex shrink-0 items-center"
                >
                    <ActionsMenu
                        count={hiddenCount(hidden)}
                        items={hidden.map((item) => ({
                            badge: item.badge,
                            href: item.href,
                            icon: item.icon,
                            label: item.title,
                        }))}
                        triggerClassName={tabClasses[variant]}
                    >
                        More
                    </ActionsMenu>
                </div>
            )}
        </div>
    );
}
