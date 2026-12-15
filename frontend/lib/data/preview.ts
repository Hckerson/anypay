import type {
    ExcludedTokenDto,
    PreviewResponseDto,
    SafetyLevel,
    TokenHistoryResponseDto,
    TokenOptionDto,
    WalletActivityResponseDto,
} from "@/lib/contract/schemas";
import { sampleHistory } from "@/lib/data/preview-history";
import { HISTORY_RANGES, TICKER_REFERENCE_MINTS } from "@/lib/preview/constants";
import type { PreviewSeed } from "@/lib/types/preview";

const SCANNED_AT = "2026-12-13T11:58:00.000Z";
const PRICE_SCALE = BigInt(10) ** BigInt(12);
const SOURCE = "CoinGecko API";

type Holding = [mint: string, symbol: string, name: string, decimals: number, balance: string, price: string, change: number | null, safety: SafetyLevel | null];

const HOLDINGS: Holding[] = [
    ["So11111111111111111111111111111111111111112", "SOL", "Solana", 9, "38420000000", "142780000000000", 612, "SAFE"],
    ["EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", "USDC", "USD Coin", 6, "2104330000", "1000400000000", 2, "SAFE"],
    ["JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", "JUP", "Jupiter", 6, "1850500000", "381500000000", 1140, "CAUTION"],
    ["jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL", "JTO", "Jito", 9, "310500000000", "2904000000000", -137, null],
    ["EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", "WIF", "dogwifhat", 6, "1250000000", "864000000000", -471, null],
    ["DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", "BONK", "Bonk", 5, "5200000000000", "23410000", 284, null],
    ["HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3", "PYTH", "Pyth Network", 6, "420000000", "152000000000", 39, null],
    ["4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R", "RAY", "Raydium", 6, "64000000", "2310000000000", -84, null],
    ["orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE", "ORCA", "Orca", 6, "21000000", "2440000000000", 115, null],
];

const valueOf = (balance: string, decimals: number, price: string): bigint =>
    (BigInt(balance) * BigInt(price)) / (BigInt(10) ** BigInt(decimals) * (PRICE_SCALE / BigInt(1_000_000)));

const option = ([mint, symbol, name, decimals, balance, price, change, safety]: Holding): TokenOptionDto => ({
    mint,
    symbol,
    name,
    decimals,
    balanceBaseUnits: balance,
    priceUsdScaled: price,
    change24hBps: change,
    valueUsdMicro: valueOf(balance, decimals, price).toString(),
    safety,
    reasons: [],
    logoUrl: null,
    covers: false,
    feeCovered: false,
    premiumBps: null,
});

const EXCLUDED: ExcludedTokenDto[] = [
    { mint: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU", symbol: "SAMO2", name: null, decimals: 9, balanceBaseUnits: "1200000000000", reason: "NO_PRICE", reasonText: "No price" },
    { mint: "9vMJfxuKxXBoEa7rM12mYLMwTacLMLDJqHozw96WQL8i", symbol: null, name: null, decimals: 6, balanceBaseUnits: "50000000", reason: "NO_PRICE", reasonText: "No price" },
];

const tokens = HOLDINGS.map(option).sort((a, b) => (BigInt(b.valueUsdMicro) > BigInt(a.valueUsdMicro) ? 1 : -1));

export const previewSampleScan = (address: string): PreviewResponseDto => ({
    address,
    tokens,
    excluded: EXCLUDED,
    totalValueUsdMicro: tokens.reduce((t, o) => t + BigInt(o.valueUsdMicro), BigInt(0)).toString(),
    scannedAt: SCANNED_AT,
    source: SOURCE,
});

const SIGNATURES = [
    "5h6xBEauJ3PK6SWCZ1PGjBvj8vDdWG3KpwATGy1ARAXFSDwt8GFXM7W5Ncn16wmqokgpiKRLuS83KUxyZyv2sUYv",
    "4sGjMW1sUnHzSxGspuhpqLDx6wiyjNtZAMdL4VZHirAn3wM1yKS3kVoGCMtgWswcBR6m6pMWGdVTkU5ksAvJHA9M",
    "2nBhEBYYvfaAe16UMNqRHre4YNSskvuYgx3M6E4JP1oDYvZEJHvoPzyUidNgNX5r9sTyN1J9UqLm6TGzeT4zq3rS",
    "3Bxs4A5Z5vZ1Kp9CAvM6uCQhW7yJ3vGeyqzQvKXXsBhFZ8bWqQyFwH4kFJqHSpTdtXk1FpxrVUnG2vYjf3Qm8wTu",
    "67b9MSwUnxmGU2FCJvZ5CkGgXr8sbPEtN6gNfQRyhGBDPbCk2FGd5D8nEjdaX4G5thbT8Zr3TbDu8wsJvNCvHeJd",
];

export const previewSampleActivity = (address: string): WalletActivityResponseDto => ({
    address,
    fetchedAt: SCANNED_AT,
    source: "Solana RPC",
    items: [
        { signature: SIGNATURES[0], blockTime: "2026-12-13T11:54:00.000Z", failed: false, kind: "RECEIVED", valueUsdMicro: "2400960000", changes: [{ mint: HOLDINGS[1][0], deltaBaseUnits: "2400000000", decimals: 6 }] },
        { signature: SIGNATURES[1], blockTime: "2026-12-13T10:58:00.000Z", failed: false, kind: "SWAP", valueUsdMicro: "3484940000", changes: [{ mint: HOLDINGS[0][0], deltaBaseUnits: "-24410000000", decimals: 9 }, { mint: HOLDINGS[2][0], deltaBaseUnits: "9134000000", decimals: 6 }] },
        { signature: SIGNATURES[2], blockTime: "2026-12-13T08:58:00.000Z", failed: false, kind: "SENT", valueUsdMicro: "2592000000", changes: [{ mint: HOLDINGS[4][0], deltaBaseUnits: "-300000000", decimals: 6 }] },
        { signature: SIGNATURES[3], blockTime: "2026-12-12T16:20:00.000Z", failed: true, kind: "OTHER", valueUsdMicro: null, changes: [] },
        { signature: SIGNATURES[4], blockTime: "2026-12-02T09:12:00.000Z", failed: false, kind: "RECEIVED", valueUsdMicro: "17133600000", changes: [{ mint: HOLDINGS[0][0], deltaBaseUnits: "120000000000", decimals: 9 }] },
    ],
});

const REFERENCE_PRICES: Record<string, [string, number]> = Object.fromEntries(
    TICKER_REFERENCE_MINTS.map((t) => {
        const held = HOLDINGS.find(([mint]) => mint === t.mint);
        return [t.mint, held ? [held[5], held[6] ?? 0] : ["1000000000000", 0]];
    }),
);

export const previewSampleHistory = (): Record<string, TokenHistoryResponseDto> => {
    const priced: [string, string, number | null][] = [
        ...tokens.map((t): [string, string, number | null] => [t.mint, t.priceUsdScaled, t.change24hBps]),
        ...Object.entries(REFERENCE_PRICES).map(([mint, [price, change]]): [string, string, number] => [mint, price, change]),
    ];
    return Object.fromEntries(
        priced.flatMap(([mint, price, change]) => HISTORY_RANGES.map((range) => [`${mint}:${range}`, sampleHistory(mint, range, price, change)])),
    );
};

export const previewSamples = (address: string | null, fx: PreviewSeed["fx"]): PreviewSeed => ({
    scan: address ? previewSampleScan(address) : null,
    activity: address ? previewSampleActivity(address) : null,
    history: previewSampleHistory(),
    fx,
});
