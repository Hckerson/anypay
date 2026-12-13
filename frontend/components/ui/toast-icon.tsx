import { HugeiconsIcon } from "@hugeicons/react";
import { Spinner } from "@/components/ui/spinner";
import { ICON_STROKE_WIDTH } from "@/lib/constants";
import { TOAST_ICON_TONE, TOAST_ICONS, TOAST_LOADING_TYPE } from "@/lib/ui/toast";
import { cn } from "@/lib/utils/cn";

type ToastIconProps = { type?: string; className?: string; iconClassName?: string };

export function ToastIcon({ type, className, iconClassName }: ToastIconProps) {
    if (!type) return null;
    const icon = TOAST_ICONS[type as keyof typeof TOAST_ICONS];
    const glyph =
        type === TOAST_LOADING_TYPE ? (
            <Spinner className={cn(TOAST_ICON_TONE, iconClassName)} />
        ) : icon ? (
            <HugeiconsIcon icon={icon} strokeWidth={ICON_STROKE_WIDTH} className={cn(TOAST_ICON_TONE, iconClassName)} />
        ) : null;
    if (!glyph) return null;
    return (
        <div className={cn("[&_svg]:pointer-events-none [&_svg]:shrink-0", className)} data-slot="toast-icon">
            {glyph}
        </div>
    );
}
