"use client";

import { Radio } from "@base-ui/react/radio";
import { FlashIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { MethodMeta } from "@/components/features/method-meta";
import { TokenIcon } from "@/components/features/token-icon";
import { TokenSafetyMark } from "@/components/features/token-safety-mark";
import type { TokenOptionDto } from "@/lib/contract/schemas";
import { usePrefersReducedMotion } from "@/lib/hooks/use-prefers-reduced-motion";
import { formatToken, formatUsdc } from "@/lib/money";
import { TOKEN_CHOICE_COPY } from "@/lib/pay/checkout-copy";
import { premiumPercent, safetyOf, tokenLabel } from "@/lib/pay/picker";
import { PICKER_COPY } from "@/lib/pay/picker-constants";
import {
    BILL_COLLAPSE_SPRING,
    BILL_REDUCED,
    DETAIL_WRAP,
    METHOD_CARD,
    METHOD_CARD_STATE,
    METHOD_FLASH,
    METHOD_NAME,
    METHOD_TRIGGER,
} from "@/lib/ui/bill-checkout";
import { cn } from "@/lib/utils/cn";

type TokenMethodRowProps = {
    option: TokenOptionDto;
    selected: boolean;
    suggested: boolean;
    detail?: ReactNode;
};

const metaOf = (option: TokenOptionDto, suggested: boolean) => {
    const premium = premiumPercent(option.premiumBps);
    return [
        { key: "held", node: TOKEN_CHOICE_COPY.held(formatToken(option.balanceBaseUnits, option.decimals, option.symbol)) },
        { key: "value", node: formatUsdc(option.valueUsdMicro) },
        { key: "safety", node: <TokenSafetyMark level={safetyOf(option.safety)} /> },
        { key: "covers", node: option.covers ? PICKER_COPY.covers : PICKER_COPY.partial },
        ...(option.feeCovered
            ? [
                  {
                      key: "fee",
                      node: (
                          <>
                              <HugeiconsIcon icon={FlashIcon} aria-hidden className={METHOD_FLASH} />
                              {TOKEN_CHOICE_COPY.feeCovered}
                          </>
                      ),
                  },
              ]
            : []),
        ...(premium ? [{ key: "premium", node: `${premium} ${PICKER_COPY.premium}` }] : []),
        ...(suggested ? [{ key: "suggested", node: <span className="font-medium text-text">{PICKER_COPY.suggested}</span> }] : []),
    ];
};

export function TokenMethodRow({ option, selected, suggested, detail }: TokenMethodRowProps) {
    const reduced = usePrefersReducedMotion();
    const closed = reduced ? { opacity: 0 } : { height: 0, opacity: 0 };

    return (
        <div className={cn(METHOD_CARD, selected ? METHOD_CARD_STATE.selected : METHOD_CARD_STATE.rest)}>
            <Radio.Root value={option.mint} render={<div />} className={METHOD_TRIGGER}>
                <TokenIcon src={option.logoUrl} />
                <span className="block min-w-0 flex-1">
                    <span className={cn("block", METHOD_NAME)}>
                        {tokenLabel(option.symbol, option.name, option.mint)}
                        {option.symbol && option.name ? <span className="font-normal text-text-muted">{` ${option.name}`}</span> : null}
                    </span>
                    <MethodMeta items={metaOf(option, suggested)} />
                </span>
            </Radio.Root>
            <AnimatePresence initial={false}>
                {selected && detail ? (
                    <motion.div
                        key="detail"
                        initial={closed}
                        animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
                        exit={closed}
                        transition={reduced ? BILL_REDUCED : BILL_COLLAPSE_SPRING}
                        className="overflow-hidden"
                    >
                        <div className={DETAIL_WRAP}>{detail}</div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}
