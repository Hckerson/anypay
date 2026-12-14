"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NEW_TAB_HINT } from "@/lib/constants";

export function FooterLink({ href, label }: { href: string; label: string }) {
    const current = usePathname() === href;
    const external = href.startsWith("https://");
    return (
        <Link
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            aria-current={current ? "page" : undefined}
            className="min-h-target-min text-text-secondary hover:text-text focus-visible:ring-focus pointer-coarse:min-h-touch-min aria-[current=page]:text-text inline-flex items-center rounded-sm text-sm underline-offset-4 transition-colors duration-(--durations-fast) outline-none focus-visible:ring-3 aria-[current=page]:font-medium aria-[current=page]:underline motion-reduce:transition-none"
        >
            {label}
            {external ? <span className="sr-only"> {NEW_TAB_HINT}</span> : null}
        </Link>
    );
}
