import Image from "next/image";
import { ATTRIBUTION_LOGOS, COINGECKO_API_URL, GECKOTERMINAL_URL, NEW_TAB_HINT } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

const SOURCES = {
    coingecko: { logo: ATTRIBUTION_LOGOS.coingeckoApi, href: COINGECKO_API_URL },
    geckoterminal: { logo: ATTRIBUTION_LOGOS.geckoterminal, href: GECKOTERMINAL_URL },
} as const;

type AttributionProps = { source: keyof typeof SOURCES; className?: string };

export function Attribution({ source, className }: AttributionProps) {
    const { logo, href } = SOURCES[source];
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn("inline-flex h-5 items-center rounded-xs", className)}
        >
            <Image src={logo.light} alt={logo.alt} width={logo.width} height={logo.height} className="h-full w-auto dark:hidden print:block" />
            <Image src={logo.dark} alt={logo.alt} width={logo.width} height={logo.height} className="hidden h-full w-auto dark:block print:hidden" />
            <span className="sr-only"> {NEW_TAB_HINT}</span>
        </a>
    );
}
