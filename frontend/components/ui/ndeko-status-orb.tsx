import { Alert02Icon, Cancel01Icon, InformationCircleIcon, Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { NDEKO_ORB_DISC, NDEKO_ORB_SIZE, NDEKO_ORB_TONE, type NdekoOrbTone } from "@/lib/ui/ndeko";
import { cn } from "@/lib/utils/cn";

const DEFAULT_GLYPH: Record<NdekoOrbTone, ReactNode> = {
    success: <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} />,
    error: <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.5} />,
    warning: <HugeiconsIcon icon={Alert02Icon} strokeWidth={2.25} />,
    info: <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2.25} />,
    loading: <HugeiconsIcon icon={Loading03Icon} strokeWidth={2.25} className="animate-spin" />,
    neutral: <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2.25} />,
    brand: <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2.25} />,
};

type StatusOrbProps = Omit<ComponentProps<"span">, "children"> & {
    tone: NdekoOrbTone;
    glyph?: ReactNode;
    size?: keyof typeof NDEKO_ORB_SIZE;
};

export function NdekoStatusOrb({ tone, glyph, size = "md", className, style, ...props }: StatusOrbProps) {
    const orbStyle = { "--orb": NDEKO_ORB_TONE[tone], ...style } as CSSProperties;
    const sizeClass = NDEKO_ORB_SIZE[size];
    return (
        <span data-slot="status-orb" aria-hidden="true" style={orbStyle} className={cn("inline-flex shrink-0 rounded-full bg-popover dark:bg-foreground/6", sizeClass.bezel, className)} {...props}>
            <span key={tone} className={cn(NDEKO_ORB_DISC, sizeClass.glyph)}>
                {glyph ?? DEFAULT_GLYPH[tone]}
            </span>
        </span>
    );
}
