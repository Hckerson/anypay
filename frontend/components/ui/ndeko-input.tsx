"use client";

import { Input, type InputProps } from "@/components/ui/input";
import { NDEKO_CONTROL_SIZES, type NdekoControlSize } from "@/lib/ui/ndeko";

type NdekoInputProps = Omit<InputProps, "size" | "variant" | "shape" | "unstyled"> & { size?: NdekoControlSize };

export function NdekoInput({ size = "default", ...props }: NdekoInputProps) {
    return <Input variant="outline" shape="rounded" size={NDEKO_CONTROL_SIZES[size]} {...props} />;
}
