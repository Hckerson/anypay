import type { ComponentProps } from "react";
import { NDEKO_CONTROL } from "@/lib/ui/ndeko";
import { NDEKO_TEXTAREA } from "@/lib/ui/ndeko-select";
import { cn } from "@/lib/utils/cn";

export function NdekoTextarea({ className, ...props }: ComponentProps<"textarea">) {
    return <textarea data-slot="textarea" className={cn(NDEKO_CONTROL, NDEKO_TEXTAREA, className)} {...props} />;
}
