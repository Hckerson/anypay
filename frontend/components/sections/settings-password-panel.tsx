"use client";

import { SettingsPanel } from "@/components/patterns/settings-panel";
import { SettingsSection } from "@/components/patterns/settings-section";
import { SettingsTextRow } from "@/components/patterns/settings-text-row";
import { SettingsPasswordSubmit } from "@/components/features/settings-password-submit";
import type { usePasswordForm } from "@/lib/hooks/use-password-form";
import { PASSWORD_FIELDS, SECURITY_SECTION } from "@/lib/settings/constants";
import { PASSWORD_COPY } from "@/lib/settings/profile-copy";
import type { PasswordField } from "@/lib/types/settings";

const LINES: Record<PasswordField, string> = { currentPassword: PASSWORD_COPY.currentLine, newPassword: PASSWORD_COPY.newLine, confirmPassword: PASSWORD_COPY.confirmLine };

const FIELDS = Object.keys(PASSWORD_FIELDS) as PasswordField[];

type SettingsPasswordPanelProps = { form: ReturnType<typeof usePasswordForm>; email: string; animatesIn: boolean };

export function SettingsPasswordPanel({ form, email, animatesIn }: SettingsPasswordPanelProps) {
    return (
        <SettingsPanel value="password" animatesIn={animatesIn}>
            <form noValidate onSubmit={form.submit} className="flex flex-col gap-3">
                <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
                <SettingsSection title={SECURITY_SECTION.title} line={SECURITY_SECTION.description}>
                    {FIELDS.map((field) => (
                        <SettingsTextRow
                            key={field}
                            inputId={`password-${field}`}
                            type="password"
                            name={field}
                            label={PASSWORD_FIELDS[field].label}
                            line={LINES[field]}
                            value={form.values[field]}
                            error={form.errors[field]}
                            autoComplete={PASSWORD_FIELDS[field].autoComplete}
                            onValueChange={(value) => form.change(field, value)}
                        />
                    ))}
                </SettingsSection>
                <SettingsPasswordSubmit outcome={form.outcome} isPending={form.isPending} />
            </form>
        </SettingsPanel>
    );
}
