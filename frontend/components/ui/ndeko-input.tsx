"use client";

import { Input as InputPrimitive } from "@base-ui/react/input";
import { NDEKO_CONTROL, NDEKO_CONTROL_SIZES, NDEKO_FILE_INPUT, NDEKO_SEARCH_INPUT, type NdekoControlSize } from "@/lib/ui/ndeko";
import { cn } from "@/lib/utils/cn";

type NdekoInputProps = Omit<InputPrimitive.Props, "className" | "size"> & { className?: string; size?: NdekoControlSize };

export function NdekoInput({ className, size = "default", ...props }: NdekoInputProps) {
    return <InputPrimitive data-slot="input" className={cn(NDEKO_CONTROL, NDEKO_CONTROL_SIZES[size], NDEKO_FILE_INPUT, NDEKO_SEARCH_INPUT, className)} {...props} />;
}
