import {
    COINGECKO_API_URL,
    COINGECKO_ATTRIBUTION,
    NEW_TAB_HINT,
} from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

type CoinGeckoAttributionProps = {
    className?: string;
};

export function CoinGeckoAttribution({ className }: CoinGeckoAttributionProps) {
    return (
        <p className={cn("text-caption text-text-secondary", className)}>
            <a
                href={COINGECKO_API_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-text rounded-xs underline underline-offset-4"
            >
                {COINGECKO_ATTRIBUTION}
                <span className="sr-only"> {NEW_TAB_HINT}</span>
            </a>
        </p>
    );
}
