import type { Currency } from "@/lib/buyer-flow/types/contracts";

export const APP_NAME = "AnyPay";
export const CURRENCIES: Currency[] = ["NGN", "USD", "EUR", "GBP"];
export const CURRENCY_DECIMALS: Record<Currency, number> = {
  NGN: 2,
  USD: 2,
  EUR: 2,
  GBP: 2,
};
export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  NGN: "₦",
  USD: "$",
  EUR: "€",
  GBP: "£",
};
export const SAMPLE_WALLET = "7mAPy6UhQ3Jk2wYvGqF8Fdm8nRvKxSVUQ9TsszBqWwX";
export const CONNECTED_WALLET = "Gv8eVfMfY7P5QwPFsxdLJaQ1nMqKjv2YdZQx5h2fnm7c";
