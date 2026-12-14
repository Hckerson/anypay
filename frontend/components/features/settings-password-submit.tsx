"use client";

import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { UPDATE_PASSWORD_LABEL } from "@/lib/settings/constants";
import { PASSWORD_COPY } from "@/lib/settings/profile-copy";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { SETTINGS_ACTIONS } from "@/lib/ui/settings";
import { cn } from "@/lib/utils/cn";

type SettingsPasswordSubmitProps = { outcome: { ok: boolean; message: string } | null; isPending: boolean };

export function SettingsPasswordSubmit({ outcome, isPending }: SettingsPasswordSubmitProps) {
    return (
        <div className={SETTINGS_ACTIONS}>
            {outcome && <p className={cn("me-auto text-caption", outcome.ok ? "text-success" : "text-error")}>{outcome.message}</p>}
            <NdekoButton type="submit" size="sm" disabled={isPending} focusableWhenDisabled aria-busy={isPending || undefined}>
                {isPending && <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className="animate-spin" />}
                {isPending ? PASSWORD_COPY.submitting : UPDATE_PASSWORD_LABEL}
            </NdekoButton>
        </div>
    );
}
