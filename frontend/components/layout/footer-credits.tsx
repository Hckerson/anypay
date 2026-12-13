import { ATTRIBUTION_CREDITS, NEW_TAB_HINT } from "@/lib/constants";

export function FooterCredits() {
    return (
        <ul className="flex flex-wrap items-center gap-x-(--gaps-lg) gap-y-(--gaps-xs)">
            {ATTRIBUTION_CREDITS.map((credit) => (
                <li key={credit.href}>
                    <a
                        href={credit.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-target-min items-center rounded-sm underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-focus transition-colors duration-(--durations-fast) hover:text-text hover:underline pointer-coarse:min-h-touch-min"
                    >
                        {credit.label}
                        <span className="sr-only"> {NEW_TAB_HINT}</span>
                    </a>
                </li>
            ))}
        </ul>
    );
}
