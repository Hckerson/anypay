"use client";

import { Coins01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import { useState } from "react";
import { METHOD_ICON } from "@/lib/ui/bill-checkout";

type TokenIconProps = { src: string | null };

export function TokenIcon({ src }: TokenIconProps) {
    const [failed, setFailed] = useState<string | null>(null);
    const shown = src !== null && failed !== src;

    return (
        <span aria-hidden className={METHOD_ICON}>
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
