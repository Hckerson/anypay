"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SettingsFrame } from "@/components/patterns/settings-frame";
import { SettingsTabs } from "@/components/patterns/settings-tabs";
import { UnsavedBar } from "@/components/patterns/unsaved-bar";
import { SettingsAppearancePanel } from "@/components/sections/settings-appearance-panel";
import { SettingsContactPanel } from "@/components/sections/settings-contact-panel";
import { SettingsDiscardDialog } from "@/components/sections/settings-discard-dialog";
import { SettingsPasswordPanel } from "@/components/sections/settings-password-panel";
import { SettingsProfilePanel } from "@/components/sections/settings-profile-panel";
import { SettingsRegionPanel } from "@/components/sections/settings-region-panel";
import { SettingsSessionPanel } from "@/components/sections/settings-session-panel";
import { announce } from "@/lib/announce";
import { HOME_ROUTE } from "@/lib/constants";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { useLogout } from "@/lib/hooks/use-logout";
import { usePasswordForm } from "@/lib/hooks/use-password-form";
import { useProfileSettings } from "@/lib/hooks/use-profile-settings";
import { useUnsavedGuard } from "@/lib/hooks/use-unsaved-guard";
import { SESSION_SECTION, SETTINGS_DESCRIPTION, SETTINGS_NAV_LABEL, SETTINGS_TITLE } from "@/lib/settings/constants";
import { hasChangeIn, SECTION_KEYS } from "@/lib/settings/profile-form";
import { SETTINGS_TABS_ORDER } from "@/lib/settings/tabs";
import type { LocalPrefs, SettingsSectionId } from "@/lib/types/settings";

type SettingsFormProps = { user: UserResponseDto; prefs: LocalPrefs | null };

export function SettingsForm({ user, prefs }: SettingsFormProps) {
    const router = useRouter();
    const profile = useProfileSettings(user, prefs);
    const password = usePasswordForm();
    const logout = useLogout();
    const [photoError, setPhotoError] = useState<string | null>(null);
    const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);
    const { settings, draft, hasSwitched: animatesIn } = profile;
    const isDirty = profile.isDirty || password.isDirty;

    useUnsavedGuard(isDirty, (href) => setPendingLeave(() => () => router.push(href)));

    const navItems = SETTINGS_TABS_ORDER.map((item) => ({
        ...item,
        hasChanges: item.id === "password" ? password.isDirty : item.id in SECTION_KEYS && hasChangeIn(settings.changedKeys, SECTION_KEYS[item.id as keyof typeof SECTION_KEYS]),
    }));

    function signOut() {
        announce(SESSION_SECTION.pending);
        logout.mutate(undefined, {
            onSuccess: () => {
                router.replace(HOME_ROUTE);
                router.refresh();
            },
            onError: () => announce(SESSION_SECTION.failed, "assertive"),
        });
    }

    function discard() {
        profile.discard();
        setPhotoError(null);
    }

    function leave() {
        const go = pendingLeave;
        discard();
        setPendingLeave(null);
        go?.();
    }

    const bar = (
        <UnsavedBar isShown={settings.isBarShown} status={settings.status} changeCount={settings.changedKeys.length} message={profile.message} onDiscard={discard} onSave={profile.save} />
    );

    return (
        <SettingsFrame title={SETTINGS_TITLE} line={SETTINGS_DESCRIPTION} bar={bar}>
            <SettingsTabs<SettingsSectionId> label={SETTINGS_NAV_LABEL} items={navItems} value={profile.section} onValueChange={profile.openSection}>
                <SettingsProfilePanel
                    draft={draft}
                    saved={settings.savedValues}
                    errors={profile.shownErrors}
                    seed={user.id}
                    photoError={photoError}
                    animatesIn={animatesIn}
                    onPhotoError={setPhotoError}
                    onChange={profile.change}
                />
                <SettingsContactPanel draft={draft} saved={settings.savedValues} errors={profile.shownErrors} animatesIn={animatesIn} onChange={profile.change} />
                <SettingsRegionPanel draft={draft} animatesIn={animatesIn} onChange={profile.change} />
                <SettingsPasswordPanel form={password} email={user.email ?? ""} walletAddress={user.walletAddress} animatesIn={animatesIn} />
                <SettingsAppearancePanel animatesIn={animatesIn} />
                <SettingsSessionPanel animatesIn={animatesIn} isPending={logout.isPending} failed={logout.isError} onSignOut={() => (isDirty ? setPendingLeave(() => signOut) : signOut())} />
            </SettingsTabs>
            <SettingsDiscardDialog open={pendingLeave !== null} onKeep={() => setPendingLeave(null)} onDiscard={leave} />
        </SettingsFrame>
    );
}
