import { afterEach, describe, expect, it, vi } from "vitest";
import { createTestIdempotencyKey, readTestMap, writeTestMap } from "@/lib/buyer-flow/pay/test-mode-storage";

afterEach(() => vi.unstubAllGlobals());

describe("test invoice idempotency keys", () => {
  it("creates a random UUID v4 without requiring crypto.randomUUID", () => {
    const id = createTestIdempotencyKey();

    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("surfaces corrupted preview storage instead of silently treating it as empty", () => {
    vi.stubGlobal("window", { localStorage: { getItem: () => "not-json" } });

    expect(() => readTestMap("broken")).toThrow("Unable to read local preview data");
  });

  it("surfaces storage write failures for the calling flow to handle", () => {
    vi.stubGlobal("window", {
      localStorage: {
        setItem: () => {
          throw new DOMException("Storage is full", "QuotaExceededError");
        },
      },
    });

    expect(() => writeTestMap("full", {})).toThrow("Unable to save local preview data");
  });
});
