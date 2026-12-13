import { describe, expect, it } from "vitest";
import {
    categoryOf,
    connectStateOf,
    errorMessageOf,
    isWalletTab,
    matchesQuery,
    matchesTab,
    searchHintOf,
    type WalletChoice,
} from "@/lib/wallet/connect";
import { WALLET_DIALOG_COPY } from "@/lib/wallet/connect-copy";
import { WALLET_COPY } from "@/lib/wallet/constants";

const phantom: WalletChoice = { name: "Phantom", icon: "data:,", detected: true };
const mobile: WalletChoice = { name: "Mobile Wallet Adapter", icon: "data:,", detected: false };
const noError = () => null;

describe("wallet connect helpers", () => {
    it("accepts only the three tabs", () => {
        expect(isWalletTab("all")).toBe(true);
        expect(isWalletTab("connected")).toBe(true);
        expect(isWalletTab("finance")).toBe(false);
    });

    it("labels a wallet by whether the browser has it", () => {
        expect(categoryOf(phantom)).toBe(WALLET_DIALOG_COPY.detected);
        expect(categoryOf(mobile)).toBe(WALLET_DIALOG_COPY.available);
    });

    it("searches name, description and category, ignoring case and spaces", () => {
        expect(matchesQuery(phantom, "  ")).toBe(true);
        expect(matchesQuery(phantom, "PHAN")).toBe(true);
        expect(matchesQuery(phantom, "browser")).toBe(true);
        expect(matchesQuery(phantom, "solflare")).toBe(false);
    });

    it("filters by tab", () => {
        expect(matchesTab(mobile, "all", null)).toBe(true);
        expect(matchesTab(mobile, "detected", null)).toBe(false);
        expect(matchesTab(phantom, "connected", "Phantom")).toBe(true);
        expect(matchesTab(phantom, "connected", null)).toBe(false);
    });

    it("derives the pill state, pending first", () => {
        const failing = () => "rejected" as const;
        expect(connectStateOf("Phantom", { pending: "Phantom", connectedName: null, errorFor: failing })).toBe("connecting");
        expect(connectStateOf("Phantom", { pending: null, connectedName: "Phantom", errorFor: noError })).toBe("connected");
        expect(connectStateOf("Phantom", { pending: null, connectedName: null, errorFor: failing })).toBe("failed");
        expect(connectStateOf("Phantom", { pending: null, connectedName: null, errorFor: noError })).toBe("idle");
    });

    it("maps each error kind to its copy", () => {
        expect(errorMessageOf("rejected", "Phantom")).toBe(WALLET_COPY.rejected("Phantom"));
        expect(errorMessageOf("notReady", "Phantom")).toBe(WALLET_COPY.notReady("Phantom"));
        expect(errorMessageOf("failed", "Phantom")).toBe(WALLET_COPY.failed("Phantom"));
    });

    it("names the tab in the search hint", () => {
        expect(searchHintOf("all")).toBe(WALLET_DIALOG_COPY.searchHintAll);
        expect(searchHintOf("detected")).toBe(WALLET_DIALOG_COPY.searchHintIn("detected"));
    });
});
