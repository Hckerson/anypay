import type { CSSProperties } from "react";
import { WalletHandoffQr } from "@/components/sections/wallet-handoff-qr";
import { HANDOFF_COPY } from "@/lib/pay/checkout-copy";
import type { HandoffSession } from "@/lib/types";
import {
    HANDOFF_BAR,
    HANDOFF_BAR_FILL,
    HANDOFF_CARD,
    HANDOFF_META,
    HANDOFF_PHONE,
    HANDOFF_PHONE_BUTTON,
    HANDOFF_PHONE_LINE,
    HANDOFF_SCREEN,
    HANDOFF_VISUAL,
} from "@/lib/ui/wallet-handoff";

const SECONDS_PER_MINUTE = 60;

type WalletHandoffVisualProps = { url: string; session: HandoffSession; generation: number; left: number; period: number };

export function WalletHandoffVisual({ url, session, generation, left, period }: WalletHandoffVisualProps) {
    const minutes = Math.floor(left / SECONDS_PER_MINUTE);
    const seconds = String(left % SECONDS_PER_MINUTE).padStart(2, "0");
    return (
        <div className={HANDOFF_VISUAL}>
            <div className={HANDOFF_PHONE} aria-hidden="true">
                <div className={HANDOFF_SCREEN}>
                    <div className="text-micro text-(--handoff-accent-ink) uppercase">{HANDOFF_COPY.kicker}</div>
                    <div className="mt-1.5 text-caption font-semibold">{session.title}</div>
                    <div className="mt-1 text-micro font-normal tracking-normal text-text-secondary">{session.detail}</div>
                    <div className="mt-3 h-17.5 rounded-lg bg-(image:--gradients-handoff-slide)" />
                    <div className={`${HANDOFF_PHONE_LINE} w-[86%]`} />
                    <div className={`${HANDOFF_PHONE_LINE} w-[64%]`} />
                    <span className={HANDOFF_PHONE_BUTTON}>{HANDOFF_COPY.phoneAction}</span>
                </div>
            </div>
            <div className={HANDOFF_CARD}>
                <WalletHandoffQr key={generation} url={url} fresh={generation > 0} />
                {period > 0 ? (
                    <>
                        <div className={HANDOFF_META}>
                            <span>{HANDOFF_COPY.refreshIn}</span>
                            <b className="font-semibold text-text figure">
                                {minutes}:{seconds}
                            </b>
                        </div>
                        <div className={HANDOFF_BAR} aria-hidden="true">
                            <i className={HANDOFF_BAR_FILL} style={{ "--handoff-t": (left / period).toFixed(3) } as CSSProperties} />
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    );
}
