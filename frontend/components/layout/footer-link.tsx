"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function FooterLink({ href, label }: { href: string; label: string }) {
    const current = usePathname() === href;
    return (
        <Link
            href={href}
            aria-current={current ? "page" : undefined}
            className="rounded-sm text-sm text-foreground/80 outline-none transition-colors duration-(--durations-fast) hover:text-foreground focus-visible:ring-3 focus-visible:ring-focus motion-reduce:transition-none"
        >
            {label}
        </Link>
    );
}
