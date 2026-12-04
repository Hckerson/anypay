"use client";

import { LinkContext } from "@/components/patterns/link/link-context";
import type { LinkProps } from "@/lib/types/link";
import { createElement, useContext } from "react";

export function Link({
    children,
    href,
    ...props
}: Omit<LinkProps, "href"> & { href?: string }) {
    const Component = useContext(LinkContext);
    if (href === undefined) return <a {...props}>{children}</a>;
    return createElement(Component, { href, ...props }, children);
}
