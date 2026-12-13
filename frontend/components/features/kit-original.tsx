import { NEW_TAB_HINT } from "@/lib/constants";
import { KIT_STATES } from "@/lib/kit/constants";
import { originalFrame } from "@/lib/kit/frame";

export function KitOriginal({ name, href }: { name: string; href: string }) {
    const frame = originalFrame(href);
    if (frame.kind === "frame") {
        return (
            <iframe
                src={frame.src}
                title={KIT_STATES.originalTitle(name)}
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                className="h-128 w-full rounded-md border border-border bg-background"
            />
        );
    }
    return (
        <div className="flex min-h-32 flex-col items-start justify-center gap-(--gaps-xs) rounded-md border border-dashed border-border p-(--paddings-md) text-sm text-text-secondary">
            {frame.kind === "blocked" ? (
                <>
                    <p>{KIT_STATES.blocked}</p>
                    <a
                        href={frame.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-target-min items-center rounded-sm text-label text-primary-dark underline-offset-4 hover:underline"
                    >
                        {KIT_STATES.openOriginal}
                        <span className="sr-only"> {NEW_TAB_HINT}</span>
                    </a>
                </>
            ) : (
                <p>{KIT_STATES.noOriginal}</p>
            )}
        </div>
    );
}
