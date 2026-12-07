export const TEST_STORAGE_KEYS = {
  invoices: "anypay:test:invoices:v1",
  receipts: "anypay:test:receipts:v1",
  quoteRevisions: "anypay:test:quote-revisions:v1",
  idempotency: "anypay:test:idempotency:v1",
} as const;

export function readTestMap<T>(key: string): Record<string, T> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new TypeError("Expected stored preview data to be an object.");
    }
    return parsed as Record<string, T>;
  } catch (error) {
    throw new Error(`Unable to read local preview data for "${key}".`, { cause: error });
  }
}

export function writeTestMap<T>(key: string, value: Record<string, T>): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    throw new Error(`Unable to save local preview data for "${key}".`, { cause: error });
  }
}

export function createTestIdempotencyKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function randomTestCode(length: number): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}
