import type { ComponentProps } from "react";
import { Textarea } from "@/components/ui/textarea";
import { NDEKO_TEXTAREA } from "@/lib/ui/ndeko-select";
import { cn } from "@/lib/utils/cn";

export function NdekoTextarea({ className, ...props }: ComponentProps<"textarea">) {
    return <Textarea variant="outline" className={cn(NDEKO_TEXTAREA, className)} {...props} />;
}
