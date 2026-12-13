import type { IconSvgElement } from "@hugeicons/react";

export type SettingsSectionId = "profile" | "contact" | "region" | "password" | "appearance" | "session";

export type ProfileSectionId = "profile" | "contact" | "region";

export type WeekStart = "monday" | "sunday";

export type TimeFormat = "24h" | "12h";

export type ProfileValues = {
    photo: string;
    name: string;
    username: string;
    title: string;
    bio: string;
    email: string;
    phone: string;
    showEmail: boolean;
    language: string;
    timeZone: string;
    weekStart: WeekStart;
    timeFormat: TimeFormat;
};

export type ProfileField = keyof ProfileValues;

export type ProfileErrors = Partial<Record<ProfileField, string>>;

export type LocalPrefs = Pick<ProfileValues, "photo" | "username" | "title" | "showEmail" | "language" | "timeZone" | "weekStart" | "timeFormat">;

export type SaveStatus = "idle" | "saving" | "saved";

export type ChoiceOption<Value extends string> = { value: Value; label: string };

export type SettingsNavItem<Id extends string> = {
    id: Id;
    label: string;
    icon: IconSvgElement;
    hasChanges: boolean;
};

export type PasswordValues = { currentPassword: string; newPassword: string; confirmPassword: string };

export type PasswordField = keyof PasswordValues;
