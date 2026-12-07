import { CURRENCY_DECIMALS, CURRENCY_SYMBOLS } from "@/lib/buyer-flow/constants";
import type { Currency, IntegerString } from "@/lib/buyer-flow/types/contracts";

export function parseDecimalToInteger(value: string, decimals: number): IntegerString | null {
  const normalized = value.trim().replaceAll(",", "");
  if (!/^\d+(?:\.\d*)?$/.test(normalized)) return null;
  const [whole, fraction = ""] = normalized.split(".");
  if (fraction.length > decimals) return null;
  const padded = fraction.padEnd(decimals, "0");
  return `${BigInt(whole || "0") * BigInt("10") ** BigInt(decimals) + BigInt(padded || "0")}`;
}

export function formatAmountInput(value: string): string {
  const normalized = value.replaceAll(",", "").trim();
  if (!/^\d*(?:\.\d*)?$/.test(normalized)) return value;
  const [whole, fraction] = normalized.split(".");
  const groupedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction === undefined ? groupedWhole : `${groupedWhole}.${fraction}`;
}

export function formatInteger(value: IntegerString | bigint, decimals: number): string {
  const amount = typeof value === "bigint" ? value : BigInt(value);
  const negative = amount < BigInt("0");
  const absolute = negative ? -amount : amount;
  const divisor = BigInt("10") ** BigInt(decimals);
  const whole = (absolute / divisor).toLocaleString("en-US");
  const fraction = (absolute % divisor).toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${negative ? "−" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
}

export function formatMoney(value: IntegerString, currency: Currency): string {
  return `${CURRENCY_SYMBOLS[currency]}${formatInteger(value, CURRENCY_DECIMALS[currency])}`;
}

export function formatUsdc(value: IntegerString): string {
  return `${formatInteger(value, 6)} USDC`;
}

export function basisPointsLabel(value: IntegerString): string {
  const bps = BigInt(value);
  if (bps === BigInt("0")) return "No premium";
  return `${formatInteger(bps, 2)}% premium`;
}
