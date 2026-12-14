"use client";

import { Coins01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useState } from "react";
import { METHOD_ICON } from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

type TokenIconProps = { src: string | null; tone?: string };

export function TokenIcon({ src, tone }: TokenIconProps) {
    const [failed, setFailed] = useState<string | null>(null);
    const shown = src !== null && failed !== src;

    return (
        <span aria-hidden className={cn(METHOD_ICON, tone)}>
            {shown ? (
                <Image
                    src={src}
                    alt=""
                    fill
                    unoptimized
                    referrerPolicy="no-referrer"
                    className="object-cover"
                    onError={() => setFailed(src)}
                />
            ) : (
                <HugeiconsIcon icon={Coins01Icon} strokeWidth={1.8} />
            )}
        </span>
    );
}
