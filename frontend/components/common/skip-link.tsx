import { MAIN_CONTENT_ID } from "@/lib/constants";
import { SKIP_LINK_LABEL } from "@/lib/site/constants";

export function SkipLink() {
    return (
        <a
            href={`#${MAIN_CONTENT_ID}`}
            className="bg-background text-label text-text sr-only z-(--z-indices-skip-link) rounded-md px-4 py-2 shadow-md focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4"
        >
            {SKIP_LINK_LABEL}
        </a>
    );
}
