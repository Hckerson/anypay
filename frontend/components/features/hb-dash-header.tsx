"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useId, useState } from "react";
import { NotificationsBell } from "@/components/layout/notifications-bell";
import { HOME_ROUTE } from "@/lib/constants";
import { DASH_COPY } from "@/lib/preview/copy";
import {
    HB_CTA,
    HB_H,
    HB_ICO,
    HB_ICON_BTN,
    HB_SEARCH,
    HB_SEARCH_ICON,
    HB_SEARCH_INPUT,
    HB_SUB,
    HB_TITLE,
    HB_TOP,
} from "@/lib/ui/hb-crypto";
import { HB_ICON, HB_STROKE } from "@/lib/ui/hb-crypto-icons";

type HbDashHeaderProps = {
    subline: string;
    masked: boolean;
    onMask: () => void;
    onFind: (term: string) => void;
    guest: boolean;
};

export function HbDashHeader({ subline, masked, onMask, onFind, guest }: HbDashHeaderProps) {
    const [term, setTerm] = useState("");
    const hintId = useId();
    return (
        <header className={HB_TOP}>
            <div className={HB_TITLE}>
                <h2 className={HB_H}>{DASH_COPY.title}</h2>
                <p className={HB_SUB}>{subline}</p>
            </div>
            <form
                role="search"
                className={HB_SEARCH}
                onSubmit={(event) => {
                    event.preventDefault();
                    onFind(term);
                }}
            >
                <HugeiconsIcon icon={HB_ICON.search} strokeWidth={HB_STROKE} className={HB_SEARCH_ICON} aria-hidden />
                <input
                    type="search"
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                    placeholder={DASH_COPY.search}
                    aria-label={DASH_COPY.search}
                    aria-describedby={hintId}
                    className={HB_SEARCH_INPUT}
                />
                <span id={hintId} className="sr-only">
                    {DASH_COPY.searchHint}
                </span>
            </form>
            <button type="button" className={HB_ICON_BTN} aria-label={masked ? DASH_COPY.show : DASH_COPY.hide} aria-pressed={masked} onClick={onMask}>
                <HugeiconsIcon icon={masked ? HB_ICON.eyeoff : HB_ICON.eye} strokeWidth={HB_STROKE} className={HB_ICO} />
            </button>
            <NotificationsBell role="USER" guest={guest} triggerClassName={HB_ICON_BTN} iconClassName={HB_ICO} />
            <Link href={HOME_ROUTE} className={HB_CTA}>
                <HugeiconsIcon icon={HB_ICON.plus} strokeWidth={HB_STROKE} className={HB_ICO} aria-hidden />
                {DASH_COPY.cta}
            </Link>
        </header>
    );
}
