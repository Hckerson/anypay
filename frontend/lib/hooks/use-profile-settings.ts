"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { announce } from "@/lib/announce";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { useSettingsDraft } from "@/lib/hooks/use-settings-draft";
import { useSettingsTab } from "@/lib/hooks/use-settings-tab";
import { useUpdateProfile } from "@/lib/hooks/use-update-profile";
import { DRAFT_DEBOUNCE_MS, SAVED_MESSAGE } from "@/lib/settings/constants";
import { writeLocalPrefs } from "@/lib/settings/local-prefs";
import { UNSAVED_COPY } from "@/lib/settings/profile-copy";
import { clearProfileDraft, readProfileDraft, writeProfileDraft } from "@/lib/settings/profile-draft";
import {
    changedKeysOf,
    errorCountOf,
    errorsOf,
    FIELD_SECTION,
    firstErrorFieldOf,
    localPrefsOf,
    profileInputOf,
    profileValuesOf,
    SERVER_KEYS,
    withoutError,
} from "@/lib/settings/profile-form";
import { SETTINGS_SIGN_IN_AGAIN } from "@/lib/settings/routes";
import { PrefsStorageError, saveFailureOf } from "@/lib/settings/save-failure";
import type { LocalPrefs, ProfileErrors, ProfileField, ProfileValues, SettingsSectionId } from "@/lib/types/settings";

const focusField = (field: ProfileField) => requestAnimationFrame(() => document.getElementById(`profile-${field}`)?.focus());

export function useProfileSettings(user: UserResponseDto, prefs: LocalPrefs | null) {
    const router = useRouter();
    const update = useUpdateProfile();
    const [initial] = useState(() => {
        const saved = profileValuesOf(user, prefs);
        return { saved, restored: prefs ? readProfileDraft(user.id, saved) : null };
    });
    const settings = useSettingsDraft<ProfileValues>(initial.saved, initial.restored ?? initial.saved);
    const [section, setSection] = useSettingsTab();
    const [hasSwitched, setHasSwitched] = useState(false);
    const [shownErrors, setShownErrors] = useState<ProfileErrors>({});
    const [notice, setNotice] = useState<string | undefined>(() => {
        const count = initial.restored ? changedKeysOf(initial.saved, initial.restored).length : 0;
        return count > 0 ? UNSAVED_COPY.restored(count) : undefined;
    });
    const { draft, changedKeys } = settings;
    const isDirty = changedKeys.length > 0;
    const errorCount = errorCountOf(shownErrors);

    useEffect(() => {
        if (notice) announce(notice);
    }, [notice]);

    useEffect(() => {
        if (!prefs) return;
        if (!isDirty) return clearProfileDraft();
        const timer = window.setTimeout(() => writeProfileDraft(user.id, draft), DRAFT_DEBOUNCE_MS);
        return () => window.clearTimeout(timer);
    }, [draft, isDirty, prefs, user.id]);

    function openSection(next: SettingsSectionId) {
        setSection(next);
        setHasSwitched(true);
    }

    function change<Field extends ProfileField>(field: Field, value: ProfileValues[Field]) {
        settings.change(field, value);
        setShownErrors((previous) => withoutError(previous, field));
        setNotice(undefined);
    }

    function showFieldError(field: ProfileField, message: string) {
        setShownErrors((previous) => ({ ...previous, [field]: message }));
        if (FIELD_SECTION[field] !== section) openSection(FIELD_SECTION[field]);
        focusField(field);
    }

    async function persist(pending: ProfileValues, changed: string[]) {
        if (SERVER_KEYS.some((key) => changed.includes(key))) await update.mutateAsync(profileInputOf(pending));
        if (!writeLocalPrefs(localPrefsOf(pending))) throw new PrefsStorageError();
    }

    async function save() {
        const errors = errorsOf(draft, Boolean(user.email));
        const firstField = firstErrorFieldOf(errors);
        setShownErrors(errors);
        setNotice(undefined);
        if (firstField) return showFieldError(firstField, errors[firstField] ?? "");
        const needsRefresh = SERVER_KEYS.some((key) => changedKeys.includes(key));
        const error = await settings.save(persist);
        if (!error) {
            clearProfileDraft();
            announce(SAVED_MESSAGE);
            if (needsRefresh) router.refresh();
            return;
        }
        const failure = saveFailureOf(error);
        announce(failure.message, "assertive");
        if (failure.kind === "field") return showFieldError(failure.field, failure.message);
        setNotice(failure.message);
        if (failure.kind === "signedOut") {
            writeProfileDraft(user.id, draft);
            router.replace(SETTINGS_SIGN_IN_AGAIN);
        }
    }

    function discard() {
        settings.discard();
        setShownErrors({});
        setNotice(undefined);
        clearProfileDraft();
    }

    const message = errorCount > 0 ? UNSAVED_COPY.fix(errorCount) : notice;

    return { settings, draft, section, hasSwitched, shownErrors, isDirty, message, openSection, change, save, discard };
}
