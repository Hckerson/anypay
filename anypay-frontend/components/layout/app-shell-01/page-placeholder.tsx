import { SHELL_PLACEHOLDER } from "@/lib/shell/constants";
import { cn } from "@/lib/utils/cn";

export function PagePlaceholder() {
    return (
        <div className="flex flex-1 flex-col gap-8">
            <div className="flex flex-col gap-2">
                <div className="bg-muted h-7 w-40 rounded-md" />
                <div className="bg-muted/60 h-4 w-80 max-w-full rounded-md" />
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
                {SHELL_PLACEHOLDER.stats.map((width) => (
                    <div
                        key={width}
                        className="flex flex-col gap-3 border-t pt-3"
                    >
                        <div
                            className={cn(
                                "bg-muted/60 h-3.5 rounded-sm",
                                width,
                            )}
                        />
                        <div className="bg-muted h-9 w-32 rounded-md" />
                    </div>
                ))}
            </div>
            <div className="flex flex-col border-t">
                {SHELL_PLACEHOLDER.rows.map((width, index) => (
                    <div
                        key={index}
                        className="flex items-center gap-4 border-b py-3.5"
                    >
                        <div
                            className={cn(
                                "bg-muted/60 h-3.5 rounded-sm",
                                width,
                            )}
                        />
                        <div className="bg-muted/60 ms-auto h-3.5 w-16 rounded-sm" />
                    </div>
                ))}
            </div>
        </div>
    );
}
