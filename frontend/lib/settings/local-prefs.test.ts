import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LOCAL_PREFS_KEY, PROFILE_DRAFT_KEY } from "@/lib/settings/constants";
import { readLocalPrefs, serverLocalPrefs, subscribeLocalPrefs, writeLocalPrefs } from "@/lib/settings/local-prefs";
import { clearProfileDraft, readProfileDraft, writeProfileDraft } from "@/lib/settings/profile-draft";
import { profileValuesOf } from "@/lib/settings/profile-form";
import { DEFAULT_PREFS } from "@/lib/settings/region";
import { SETTINGS_SAMPLE_USER } from "@/lib/data/settings";

const store = new Map<string, string>();

beforeEach(() => {
    store.clear();
    vi.stubGlobal("localStorage", {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
    });
    vi.stubGlobal("addEventListener", vi.fn());
    vi.stubGlobal("removeEventListener", vi.fn());
    vi.stubGlobal("dispatchEvent", vi.fn());
});

afterEach(() => vi.unstubAllGlobals());

describe("local prefs store", () => {
    it("reads defaults on the server and when nothing is stored", () => {
        expect(serverLocalPrefs()).toBeNull();
        expect(readLocalPrefs()).toEqual(DEFAULT_PREFS);
    });

    it("keeps one snapshot per stored value and drops fields of the wrong type", () => {
        store.set(LOCAL_PREFS_KEY, JSON.stringify({ ...DEFAULT_PREFS, title: "Owner", showEmail: "yes" }));
        const first = readLocalPrefs();
        expect(first).toEqual({ ...DEFAULT_PREFS, title: "Owner" });
        expect(readLocalPrefs()).toBe(first);
    });

    it("writes, tells subscribers, and reports a full storage", () => {
        expect(writeLocalPrefs({ ...DEFAULT_PREFS, language: "fr-FR" })).toBe(true);
        expect(readLocalPrefs().language).toBe("fr-FR");
        expect(dispatchEvent).toHaveBeenCalled();
        vi.stubGlobal("localStorage", { setItem: () => { throw new Error("quota"); }, getItem: () => null });
        expect(writeLocalPrefs(DEFAULT_PREFS)).toBe(false);
        const unsubscribe = subscribeLocalPrefs(() => {});
        unsubscribe();
        expect(removeEventListener).toHaveBeenCalledTimes(2);
    });
});

describe("profile draft", () => {
    const values = profileValuesOf(SETTINGS_SAMPLE_USER, DEFAULT_PREFS);

    it("restores a draft only for the same user and shape", () => {
        writeProfileDraft(SETTINGS_SAMPLE_USER.id, { ...values, title: "Owner" });
        expect(readProfileDraft(SETTINGS_SAMPLE_USER.id, values)?.title).toBe("Owner");
        expect(readProfileDraft("someone-else", values)).toBeNull();
        store.set(PROFILE_DRAFT_KEY, "{broken");
        expect(readProfileDraft(SETTINGS_SAMPLE_USER.id, values)).toBeNull();
        clearProfileDraft();
        expect(store.has(PROFILE_DRAFT_KEY)).toBe(false);
    });
});
