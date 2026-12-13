import { MAIN_CONTENT_ID, SKIP_LINK_LABEL } from "@/lib/constants";

export function SkipLink() {
    return (
        <a
            href={`#${MAIN_CONTENT_ID}`}
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-(--z-indices-skip-link) focus:rounded-md focus:bg-background-alt focus:px-3 focus:py-2 focus:text-label focus:text-text focus:shadow-md"
        >
            {SKIP_LINK_LABEL}
        </a>
    );
}
