import { Download04Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { WalletHandoffForm } from "@/components/sections/wallet-handoff-form";
import type { StoreLink } from "@/lib/types";
import { HANDOFF_EYEBROW, HANDOFF_STEP, HANDOFF_STEPS, HANDOFF_STORE, HANDOFF_SUB, HANDOFF_TITLE } from "@/lib/ui/wallet-handoff";

type WalletHandoffCopyProps = {
    eyebrow: string;
    title: string;
    subtitle?: string;
    steps: readonly string[];
    storeLinks: StoreLink[];
    onSend?: (phone: string) => void;
};

export function WalletHandoffCopy({ eyebrow, title, subtitle, steps, storeLinks, onSend }: WalletHandoffCopyProps) {
    return (
        <div className="relative min-w-0">
            <span className={HANDOFF_EYEBROW}>
                <HugeiconsIcon icon={SmartPhone01Icon} strokeWidth={1.8} className="size-icon-sm text-(--handoff-accent)" aria-hidden />
                {eyebrow}
            </span>
            <h2 className={HANDOFF_TITLE}>{title}</h2>
            {subtitle ? <p className={HANDOFF_SUB}>{subtitle}</p> : null}
            <ol className={HANDOFF_STEPS}>
                {steps.map((step) => (
                    <li key={step} className={HANDOFF_STEP}>
                        {step}
                    </li>
                ))}
            </ol>
            {onSend ? <WalletHandoffForm onSend={onSend} /> : null}
            {storeLinks.length > 0 ? (
                <div className="mt-3.5 flex flex-wrap gap-2">
                    {storeLinks.map((store) => (
                        <a key={store.label} href={store.href} className={HANDOFF_STORE}>
                            <HugeiconsIcon icon={Download04Icon} strokeWidth={1.8} className="size-3.5" aria-hidden />
                            {store.label}
                        </a>
                    ))}
                </div>
            ) : null}
        </div>
    );
}
