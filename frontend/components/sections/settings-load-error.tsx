"use client";

import { Alert02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { LOAD_FAILED_BODY, LOAD_FAILED_TITLE, SETTINGS_TITLE } from "@/lib/settings/constants";
import { RETRY_LABEL } from "@/lib/site/constants";
import { NDEKO_ICON_STROKE } from "@/lib/ui/ndeko";
import { SETTINGS_COLUMN, SETTINGS_EMPTY, SETTINGS_EMPTY_ICON, SETTINGS_FRAME, SETTINGS_TITLE_CLASS } from "@/lib/ui/settings";

export function SettingsLoadError({ onRetry }: { onRetry: () => void }) {
    return (
        <div className={SETTINGS_FRAME}>
            <div className={SETTINGS_COLUMN}>
                <h1 className={SETTINGS_TITLE_CLASS}>{SETTINGS_TITLE}</h1>
                <div role="alert" className={SETTINGS_EMPTY}>
                    <span className={SETTINGS_EMPTY_ICON}>
                        <HugeiconsIcon icon={Alert02Icon} strokeWidth={NDEKO_ICON_STROKE} aria-hidden="true" className="size-4.5" />
                    </span>
                    <p className="mt-4 text-base font-medium text-foreground">{LOAD_FAILED_TITLE}</p>
                    <p className="mt-1 max-w-sm text-sm text-balance text-muted-foreground">{LOAD_FAILED_BODY}</p>
                    <NdekoButton variant="outline" size="sm" className="mt-4" onClick={onRetry}>
                        {RETRY_LABEL}
                    </NdekoButton>
                </div>
            </div>
        </div>
    );
}
