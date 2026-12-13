"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { NDEKO_SWITCH, NDEKO_SWITCH_THUMB } from "@/lib/ui/ndeko-select";
import { cn } from "@/lib/utils/cn";

type NdekoSwitchProps = Omit<SwitchPrimitive.Root.Props, "className"> & { className?: string };

export function NdekoSwitch({ className, ...props }: NdekoSwitchProps) {
    return (
        <SwitchPrimitive.Root data-slot="switch" className={cn(NDEKO_SWITCH, className)} {...props}>
            <SwitchPrimitive.Thumb data-slot="switch-thumb" className={NDEKO_SWITCH_THUMB} />
        </SwitchPrimitive.Root>
    );
}
