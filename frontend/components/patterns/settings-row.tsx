import type { ReactNode } from "react";
import { SETTINGS_ROW, SETTINGS_ROW_LABEL, SETTINGS_ROW_LINE } from "@/lib/ui/settings";

type SettingsRowProps = { label: string; line: ReactNode; labelId?: string; lineId?: string; htmlFor?: string; children: ReactNode };

export function SettingsRow({ label, line, labelId, lineId, htmlFor, children }: SettingsRowProps) {
    return (
        <div className={SETTINGS_ROW}>
            <div className="flex min-w-0 flex-col gap-0.5">
                {htmlFor ? (
                    <label id={labelId} htmlFor={htmlFor} className={SETTINGS_ROW_LABEL}>
                        {label}
                    </label>
                ) : (
                    <p id={labelId} className={SETTINGS_ROW_LABEL}>
                        {label}
                    </p>
                )}
                <p id={lineId} className={SETTINGS_ROW_LINE}>
                    {line}
                </p>
            </div>
            <div className="flex shrink-0 flex-col sm:items-end">{children}</div>
        </div>
    );
}
