import { Globe02Icon, TestTube01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { ICON_STROKE_WIDTH, NETWORK_LABELS } from "@/lib/constants";
import type { Network } from "@/lib/wallet/config";

type NetworkChipProps = {
    network: Network;
};

const NETWORK_MARKS = {
    DEVNET: { variant: "highlight", icon: TestTube01Icon },
    MAINNET: { variant: "neutral", icon: Globe02Icon },
} as const satisfies Record<
    Network,
    { variant: BadgeVariant; icon: typeof Globe02Icon }
>;

export function NetworkChip({ network }: NetworkChipProps) {
    const { variant, icon } = NETWORK_MARKS[network];

    return (
        <Badge variant={variant} data-network={network}>
            <HugeiconsIcon
                aria-hidden
                icon={icon}
                strokeWidth={ICON_STROKE_WIDTH}
            />
            {NETWORK_LABELS[network]}
        </Badge>
    );
}
