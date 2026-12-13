import type { ReactNode } from "react";
import { SETTINGS_COLUMN, SETTINGS_FRAME, SETTINGS_LINE, SETTINGS_TITLE_CLASS } from "@/lib/ui/settings";

type SettingsFrameProps = { title: string; line: string; bar: ReactNode; children: ReactNode };

export function SettingsFrame({ title, line, bar, children }: SettingsFrameProps) {
    return (
        <div className={SETTINGS_FRAME}>
            <div className={SETTINGS_COLUMN}>
                <header className="flex flex-col gap-1">
                    <h1 className={SETTINGS_TITLE_CLASS}>{title}</h1>
                    <p className={SETTINGS_LINE}>{line}</p>
                </header>
                {children}
            </div>
            {bar}
        </div>
    );
}
