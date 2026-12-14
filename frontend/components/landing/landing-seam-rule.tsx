import { cn } from "@/lib/utils/cn";

export function LandingSeamRule({ className }: { className?: string }) {
    return (
        <div aria-hidden className={cn("relative h-0.5 w-full", className)}>
            <div className="seam-dashes absolute inset-0 rounded-full" />
            <div className="seam-join-x absolute inset-0 rounded-full" />
        </div>
    );
}
