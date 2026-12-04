"use client";

import { isActiveHref } from "@/components/layout/app-shell/is-active-href";
import type { MobileNavProps } from "@/components/layout/app-shell/mobile-nav";
import { isPlainClick, Link } from "@/components/patterns/link";
import { renderTag } from "@/components/patterns/tag";

export function MobileNavLinks({
    items,
    onNavigate,
    pathname,
}: Pick<MobileNavProps, "items" | "pathname"> & { onNavigate: () => void }) {
    return (
        <ul className="flex flex-col gap-0.5">
            {items.map((item) => {
                const active = isActiveHref(item.href, pathname);
                return (
                    <li key={item.href}>
                        <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            data-active={active || undefined}
                            onClick={(event) => {
                                if (isPlainClick(event)) onNavigate();
                            }}
                            className="text-muted-foreground hover:bg-foreground/5 hover:text-foreground data-active:bg-foreground/10 data-active:text-foreground focus-visible:ring-ring/50 flex h-11 items-center gap-4 rounded-md px-4 text-sm font-medium outline-none focus-visible:ring-3 [&_svg]:size-4 [&_svg]:shrink-0"
                        >
                            {item.icon}
                            <span className="min-w-0 flex-1 truncate">
                                {item.title}
                            </span>
                            {item.badge !== undefined && renderTag(item.badge)}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
