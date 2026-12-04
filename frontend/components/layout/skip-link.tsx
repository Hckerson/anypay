import { MAIN_CONTENT_ID } from "@/lib/constants";
import { SKIP_LINK_LABEL } from "@/lib/dashboard/constants";

export function SkipLink() {
    return (
        <a
            href={`#${MAIN_CONTENT_ID}`}
            className="bg-background text-foreground sr-only rounded-md border px-3 py-2 text-sm font-medium shadow-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-(--z-indices-skip-link)"
        >
            {SKIP_LINK_LABEL}
        </a>
    );
}
