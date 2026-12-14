"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function FooterLink({ href, label }: { href: string; label: string }) {
    const current = usePathname() === href;
    return (
        <Link
            href={href}
            aria-current={current ? "page" : undefined}
            className="inline-flex min-h-target-min items-center rounded-sm text-sm text-text-secondary underline-offset-4 outline-none transition-colors duration-(--durations-fast) hover:text-text focus-visible:ring-3 focus-visible:ring-focus motion-reduce:transition-none pointer-coarse:min-h-touch-min aria-[current=page]:font-medium aria-[current=page]:text-text aria-[current=page]:underline"
        >
            {label}
        </Link>
    );
}
