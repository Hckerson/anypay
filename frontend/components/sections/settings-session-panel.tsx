"use client";

import { LoaderCircleIcon, Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { SettingsPanel } from "@/components/patterns/settings-panel";
import { SettingsRow } from "@/components/patterns/settings-row";
import { SettingsSection } from "@/components/patterns/settings-section";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { SIGN_OUT_LABEL } from "@/lib/dashboard/constants";
import { SESSION_SECTION } from "@/lib/settings/constants";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";

type SettingsSessionPanelProps = { animatesIn: boolean; isPending: boolean; failed: boolean; onSignOut: () => void };

export function SettingsSessionPanel({ animatesIn, isPending, failed, onSignOut }: SettingsSessionPanelProps) {
    return (
        <SettingsPanel value="session" animatesIn={animatesIn}>
            <SettingsSection title={SESSION_SECTION.title} line={SESSION_SECTION.description}>
                <SettingsRow label={SESSION_SECTION.rowLabel} line={failed ? <span className="text-error">{SESSION_SECTION.failed}</span> : SESSION_SECTION.rowLine}>
                    <NdekoButton variant="outline" size="sm" disabled={isPending} focusableWhenDisabled aria-busy={isPending || undefined} onClick={onSignOut}>
                        <HugeiconsIcon icon={isPending ? LoaderCircleIcon : Logout01Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className={isPending ? "animate-spin" : undefined} />
                        {isPending ? SESSION_SECTION.pending : SIGN_OUT_LABEL}
                    </NdekoButton>
                </SettingsRow>
            </SettingsSection>
        </SettingsPanel>
    );
}
