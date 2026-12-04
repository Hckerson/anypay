import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export default function StatusPage({
    title,
    body,
    children,
    inShell = false,
}: {
    title: string;
    body: string;
    children: ReactNode;
    inShell?: boolean;
}) {
    const Root = inShell ? "div" : "main";

    return (
        <Root
            className={cn(
                "mx-auto flex max-w-prose flex-col items-start justify-center gap-4 px-6 py-12",
                inShell ? "min-h-96" : "min-h-dvh",
            )}
        >
            <h1 className="text-h3 text-text">{title}</h1>
            <p className="text-text-secondary">{body}</p>
            <div className="flex flex-wrap gap-2">{children}</div>
        </Root>
    );
}
