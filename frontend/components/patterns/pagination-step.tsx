"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { PAGINATION_BUTTON, PAGINATION_NAV } from "@/lib/ui/pagination";
import { cn } from "@/lib/utils/cn";

export function PaginationStep({ href, label, disabled, children }: { href: string; label: string; disabled: boolean; children: ReactNode }) {
    const className = cn(PAGINATION_BUTTON, PAGINATION_NAV);
    if (disabled) {
        return (
            <a role="link" aria-label={label} aria-disabled="true" className={className}>
                {children}
            </a>
        );
    }
    return (
        <Link href={href} aria-label={label} className={className} scroll={false}>
            {children}
        </Link>
    );
}
