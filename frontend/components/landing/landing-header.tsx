"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Lockup } from "@/components/brand/lockup";
import { HOME_ROUTE, LOGIN_ROUTE, PREVIEW_ROUTE } from "@/lib/constants";
import { INVOICE_COPY } from "@/lib/invoice/constants";
import { LANDING_HEADER, LANDING_IDS } from "@/lib/landing/copy";
import { SIGN_IN_LABEL } from "@/lib/site/constants";
import { LANDING_CTA_SM, LANDING_NAV_LINK } from "@/lib/ui/landing";
import { cn } from "@/lib/utils/cn";

export function LandingHeader() {
    const sentinel = useRef<HTMLDivElement>(null);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const node = sentinel.current;
        if (!node) return;
        const observer = new IntersectionObserver(([entry]) =>
            setScrolled(!entry.isIntersecting),
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <>
            <div
                ref={sentinel}
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-2"
            />
            <header
                data-scrolled={scrolled}
                className={cn(
                    "group/header sticky top-0 z-40 -mb-16 h-16 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-(--durations-normal)",
                    "data-[scrolled=false]:on-stage",
                    "data-[scrolled=true]:border-border data-[scrolled=true]:bg-background/80 data-[scrolled=true]:backdrop-blur-md",
                )}
            >
                <nav
                    aria-label={LANDING_HEADER.nav}
                    className="max-w-page mx-auto flex h-full w-full items-center gap-(--gaps-sm) px-(--paddings-md) md:px-(--paddings-lg)"
                >
                    <Link
                        href={HOME_ROUTE}
                        aria-label={INVOICE_COPY.homeLabel}
                        className="min-h-target-min rounded-ndeko-md focus-visible:ring-focus pointer-coarse:min-h-touch-min me-auto inline-flex items-center outline-none focus-visible:ring-3"
                    >
                        <Lockup
                            markClassName="size-6"
                            className="text-base font-semibold"
                        />
                    </Link>
                    <a
                        href={`#${LANDING_IDS.how}`}
                        className={cn(
                            LANDING_NAV_LINK,
                            "hidden sm:inline-flex",
                        )}
                    >
                        {LANDING_HEADER.how}
                    </a>
                    <Link
                        href={PREVIEW_ROUTE}
                        className={cn(
                            LANDING_NAV_LINK,
                            "hidden sm:inline-flex",
                        )}
                    >
                        {LANDING_HEADER.preview}
                    </Link>
                    <Link href={LOGIN_ROUTE} className={LANDING_NAV_LINK}>
                        {SIGN_IN_LABEL}
                    </Link>
                    <a
                        href={`#${LANDING_IDS.create}`}
                        className={cn(
                            LANDING_CTA_SM,
                            "group-data-[scrolled=false]/header:bg-stage-action group-data-[scrolled=false]/header:text-stage-ink",
                        )}
                    >
                        {LANDING_HEADER.create}
                    </a>
                </nav>
            </header>
        </>
    );
}
