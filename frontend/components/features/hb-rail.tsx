import { HugeiconsIcon } from "@hugeicons/react";
import { Mark } from "@/components/brand/mark";
import { shortAddress } from "@/lib/address";
import { PREVIEW_ANCHOR } from "@/lib/preview/constants";
import { DASH_COPY, NAV_COPY } from "@/lib/preview/copy";
import { identityTile } from "@/lib/ui/identity";
import { HB_AVATAR, HB_ICO, HB_LOGO, HB_RAIL, HB_RAIL_BTN, HB_RAIL_FOOT, HB_RAIL_FOOT_BTN } from "@/lib/ui/hb-crypto";
import { HB_ICON, HB_STROKE } from "@/lib/ui/hb-crypto-icons";
import { SITE_NAME } from "@/lib/site/constants";
import { cn } from "@/lib/utils/cn";

const NAV = [
    { id: PREVIEW_ANCHOR.balance, label: NAV_COPY.balance, icon: HB_ICON.home },
    { id: PREVIEW_ANCHOR.holdings, label: NAV_COPY.holdings, icon: HB_ICON.wallet },
    { id: PREVIEW_ANCHOR.chart, label: NAV_COPY.chart, icon: HB_ICON.chart },
    { id: PREVIEW_ANCHOR.activity, label: NAV_COPY.activity, icon: HB_ICON.swap },
    { id: PREVIEW_ANCHOR.plan, label: NAV_COPY.plan, icon: HB_ICON.layers },
] as const;

type HbRailProps = { address: string | null; current: string; onNav: (id: string) => void };

export function HbRail({ address, current, onNav }: HbRailProps) {
    return (
        <aside className={HB_RAIL} aria-label={DASH_COPY.railLabel}>
            <span className={HB_LOGO} title={SITE_NAME}>
                <Mark variant="glyph" tone="mono" className="size-4.5" />
            </span>
            <nav aria-label={DASH_COPY.railLabel} className="contents">
                {NAV.map((item) => (
                    <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={HB_RAIL_BTN}
                        aria-label={item.label}
                        title={item.label}
                        aria-current={current === item.id ? "location" : undefined}
                        onClick={() => onNav(item.id)}
                    >
                        <HugeiconsIcon icon={item.icon} strokeWidth={HB_STROKE} className={HB_ICO} />
                    </a>
                ))}
            </nav>
            <div className={HB_RAIL_FOOT}>
                <a
                    href={`#${PREVIEW_ANCHOR.holdings}`}
                    className={cn(HB_RAIL_BTN, HB_RAIL_FOOT_BTN)}
                    aria-label={NAV_COPY.safety}
                    title={NAV_COPY.safety}
                    onClick={() => onNav(PREVIEW_ANCHOR.holdings)}
                >
                    <HugeiconsIcon icon={HB_ICON.shield} strokeWidth={HB_STROKE} className={HB_ICO} />
                </a>
                {address ? (
                    <span
                        className={cn(HB_AVATAR, identityTile(address))}
                        role="img"
                        aria-label={NAV_COPY.wallet(shortAddress(address))}
                        title={address}
                    >
                        {address.slice(0, 2).toUpperCase()}
                    </span>
                ) : null}
            </div>
        </aside>
    );
}
