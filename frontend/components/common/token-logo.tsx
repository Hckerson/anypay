"use client";

import { Avatar } from "@base-ui/react/avatar";
import { cn } from "@/lib/utils/cn";

type TokenLogoProps = {
    src?: string | null;
    symbol: string;
    size?: "sm" | "md" | "lg";
    decorative?: boolean;
};

const SIZES = {
    sm: { box: "size-icon-md text-micro", px: 20, letters: 1 },
    md: { box: "size-avatar text-micro", px: 32, letters: 2 },
    lg: { box: "size-control-lg text-label", px: 48, letters: 2 },
} as const;

export function TokenLogo({
    src,
    symbol,
    size = "md",
    decorative = false,
}: TokenLogoProps) {
    const { box, px, letters } = SIZES[size];

    return (
        <Avatar.Root
            role={decorative ? undefined : "img"}
            aria-label={decorative ? undefined : symbol}
            aria-hidden={decorative || undefined}
            className={cn(
                "bg-background-muted relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none",
                box,
            )}
        >
            {src ? (
                <Avatar.Image
                    src={src}
                    alt=""
                    width={px}
                    height={px}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                />
            ) : null}
            <Avatar.Fallback
                aria-hidden
                className="text-text-secondary font-mono uppercase"
            >
                {symbol.slice(0, letters)}
            </Avatar.Fallback>
        </Avatar.Root>
    );
}
