"use client";

import { useEffect, useState } from "react";
import { SAVED_HOLD_MS } from "@/lib/settings/constants";
import { changedKeysOf } from "@/lib/settings/profile-form";
import type { SaveStatus } from "@/lib/types/settings";

const statusAfterEditOf = (current: SaveStatus): SaveStatus => (current === "saved" ? "idle" : current);

export function useSettingsDraft<Values extends Record<string, unknown>>(initialSaved: Values, initialDraft: Values = initialSaved) {
    const [savedValues, setSavedValues] = useState(initialSaved);
    const [draft, setDraft] = useState(initialDraft);
    const [status, setStatus] = useState<SaveStatus>("idle");
    const changedKeys = changedKeysOf(savedValues, draft);
    const isBarShown = changedKeys.length > 0 || status !== "idle";

    useEffect(() => {
        if (status !== "saved") return;
        const timer = window.setTimeout(() => setStatus("idle"), SAVED_HOLD_MS);
        return () => window.clearTimeout(timer);
    }, [status]);

    function change<Key extends keyof Values>(key: Key, value: Values[Key]) {
        setDraft((previous) => ({ ...previous, [key]: value }));
        setStatus(statusAfterEditOf);
    }

    function discard() {
        setDraft(savedValues);
    }

    async function save(persist: (pending: Values, changed: string[]) => Promise<void>): Promise<unknown> {
        if (status === "saving") return null;
        const pending = draft;
        setStatus("saving");
        try {
            await persist(pending, changedKeys);
            setSavedValues(pending);
            setStatus("saved");
            return null;
        } catch (error) {
            setStatus("idle");
            return error;
        }
    }

    return { savedValues, draft, changedKeys, status, isBarShown, change, discard, save };
}
