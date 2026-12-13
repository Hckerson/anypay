import { useId, type ReactNode } from "react";
import { SETTINGS_HEADING, SETTINGS_ROW_LINE, SETTINGS_SURFACE } from "@/lib/ui/settings";

type SettingsSectionProps = { title: string; line?: string; action?: ReactNode; children: ReactNode };

export function SettingsSection({ title, line, action, children }: SettingsSectionProps) {
    const headingId = useId();

    return (
        <section aria-labelledby={headingId} className="flex flex-col gap-3">
            <div className="flex items-end justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                    <h2 id={headingId} className={SETTINGS_HEADING}>
                        {title}
                    </h2>
                    {line && <p className={SETTINGS_ROW_LINE}>{line}</p>}
                </div>
                {action}
            </div>
            <div className={SETTINGS_SURFACE}>{children}</div>
        </section>
    );
}
