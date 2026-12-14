import { PAGINATION_ICON_PATHS } from "@/lib/ui/pagination";

export function PaginationIcon({ path }: { path: keyof typeof PAGINATION_ICON_PATHS }) {
    return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={PAGINATION_ICON_PATHS[path]} />
        </svg>
    );
}
