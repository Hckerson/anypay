import type {
    PlanResponseDto,
    QuoteResponseDto,
    TokenOptionDto,
} from "@/lib/contract/schemas";

export type QuoteLine = {
    mint: string;
    symbol: string;
    decimals: number;
    logoUrl: string | null;
    inBaseUnits: string;
    outUsdcMinor: string;
};

const MINT_EDGE = 4;

export const shortMint = (mint: string): string =>
    mint.length > MINT_EDGE * 2 + 1
        ? `${mint.slice(0, MINT_EDGE)}…${mint.slice(-MINT_EDGE)}`
        : mint;

export const quoteLines = (
    quotes: QuoteResponseDto[],
    options: TokenOptionDto[],
    plan: PlanResponseDto | undefined,
): QuoteLine[] =>
    quotes.map((quote) => {
        const option = options.find((entry) => entry.mint === quote.mint);
        const leg = plan?.legs.find((entry) => entry.mint === quote.mint);
        return {
            mint: quote.mint,
            symbol: option?.symbol ?? leg?.symbol ?? shortMint(quote.mint),
            decimals: option?.decimals ?? leg?.decimals ?? 0,
            logoUrl: option?.logoUrl ?? null,
            inBaseUnits: quote.inBaseUnits,
            outUsdcMinor: quote.outUsdcMinor,
        };
    });

export const totalUsdcOf = (lines: QuoteLine[]): string =>
    lines
        .reduce((sum, line) => sum + BigInt(line.outUsdcMinor), BigInt(0))
        .toString();
