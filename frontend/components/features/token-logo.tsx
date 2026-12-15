"use client";

import Image from "next/image";
import { useMemo, useState, type ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { optimizableLogo } from "@/lib/brand/token-logo";
import { LOGO_PIXELS, LOGO_SIZES, LOGO_TILE, LOGO_TILE_FILL, pixelFont, type LogoSize } from "@/lib/ui/asset-row";
import { cn } from "@/lib/utils/cn";

const FONT_RATIO = 0.375;
const FONT_FLOOR = 8;
const TOKEN_ALT = "Token";

export type TokenLogoProps = {
    src?: string | null;
    symbol?: string | null;
    name?: string | null;
    address?: string | null;
    size?: LogoSize | number;
    fallback?: ReactNode;
    showTooltip?: boolean;
    tooltipContent?: ReactNode;
    variant?: "tile" | "bare";
    priority?: boolean;
    className?: string;
    imageClassName?: string;
    fallbackClassName?: string;
};

const fallbackText = ({ address, name, symbol }: Pick<TokenLogoProps, "address" | "name" | "symbol">) => {
    if (symbol) return symbol.slice(0, 4).toUpperCase();
    if (name) return name.slice(0, 2).toUpperCase();
    if (address) return address.slice(0, 2).toUpperCase();
    return "?";
};

export function TokenLogo({
    src,
    symbol,
    name,
    address,
    size = "md",
    fallback,
    showTooltip = false,
    tooltipContent,
    variant = "tile",
    priority = false,
    className,
    imageClassName,
    fallbackClassName,
}: TokenLogoProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const shouldShowImage = Boolean(src) && failedSrc !== src;
    const alt = useMemo(() => (name && symbol ? `${name} (${symbol})` : (name ?? symbol ?? address ?? TOKEN_ALT)), [address, name, symbol]);
    const tooltip = tooltipContent ?? name ?? symbol ?? address;
    const bare = variant === "bare" && shouldShowImage;
    const px = typeof size === "number" ? size : undefined;

    const logo = (
        <span
            className={cn(LOGO_TILE, bare ? null : LOGO_TILE_FILL, px === undefined ? LOGO_SIZES[size as LogoSize] : null, className)}
            style={{ width: px, height: px, fontSize: px === undefined ? undefined : pixelFont(px, FONT_RATIO, FONT_FLOOR) }}
        >
            {shouldShowImage && src ? (
                <Image
                    src={src}
                    alt={alt}
                    fill
                    sizes={`${px ?? LOGO_PIXELS[size as LogoSize]}px`}
                    unoptimized={!optimizableLogo(src)}
                    className={cn(variant === "bare" ? "object-contain" : "object-cover", imageClassName)}
                    loading={priority ? "eager" : "lazy"}
                    fetchPriority={priority ? "high" : undefined}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedSrc(src)}
                />
            ) : (
                <span className={cn("select-none", fallbackClassName)}>{fallback ?? fallbackText({ address, name, symbol })}</span>
            )}
        </span>
    );

    if (!showTooltip || tooltip == null) return logo;

    return (
        <Tooltip>
            <TooltipTrigger render={logo} />
            <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
    );
}
