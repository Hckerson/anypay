import { PASSWORD_MIN_LENGTH } from "@/lib/constants";

export const SETTINGS_TITLE = "Settings";

export const SETTINGS_EYEBROW = "Account";

export const SETTINGS_NAV_LABEL = "Settings sections";

export const SETTINGS_DESCRIPTION =
    "Manage your profile, password and how the app looks.";

export const PROFILE_SECTION = {
    id: "profile",
    title: "Profile",
    description: "How you appear across the app.",
} as const;

export const SECURITY_SECTION = {
    id: "security",
    title: "Password",
    description: `Use at least ${PASSWORD_MIN_LENGTH} characters. You'll stay signed in.`,
} as const;

export const APPEARANCE_SECTION = {
    id: "appearance",
    title: "Appearance",
    description: "Choose a theme, or follow your device.",
} as const;

export const PROFILE_FIELDS = {
    fullName: { label: "Full name", autoComplete: "name", type: "text" },
    email: { label: "Email", autoComplete: "email", type: "email" },
    phoneNumber: {
        label: "Phone",
        autoComplete: "tel",
        type: "tel",
        optional: true,
    },
    bio: { label: "Bio", hint: "A line or two about you.", optional: true },
} as const;

export const PASSWORD_FIELDS = {
    currentPassword: {
        label: "Current password",
        autoComplete: "current-password",
    },
    newPassword: { label: "New password", autoComplete: "new-password" },
    confirmPassword: {
        label: "Confirm new password",
        autoComplete: "new-password",
    },
} as const;

export const THEME_OPTIONS = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "system", label: "System" },
] as const;

export const SAVE_LABEL = "Save changes";

export const UPDATE_PASSWORD_LABEL = "Update password";

export const CANCEL_LABEL = "Cancel";

export const SAVED_MESSAGE = "Saved";

export const PASSWORD_UPDATED_MESSAGE = "Password updated";

export const PASSWORD_MISMATCH = "The passwords don't match";

export const NAME_REQUIRED = "Enter your name";

export const EMAIL_INVALID = "Enter a valid email address";

export const PASSWORD_UNAVAILABLE =
    "Changing your password isn't available yet. Try again later.";

export const LOAD_FAILED_TITLE = "Your settings didn't load";

export const LOAD_FAILED_BODY =
    "We couldn't reach the server. Your settings are unchanged.";

export const DISCARD_DIALOG = {
    title: "Discard changes?",
    body: "Your edits to this section haven't been saved and will be lost.",
    keep: "Keep editing",
    discard: "Discard changes",
} as const;

export const CURRENT_PASSWORD_REQUIRED = "Enter your current password";

export const PASSWORD_TOO_SHORT = `Use at least ${PASSWORD_MIN_LENGTH} characters`;

export const OPTIONAL_LABEL = "Optional";

export const PASSWORD_TOGGLE_LABEL = {
    show: "Show password",
    hide: "Hide password",
} as const;

export const SETTINGS_SECTIONS = [
    PROFILE_SECTION,
    SECURITY_SECTION,
    APPEARANCE_SECTION,
] as const;

export const AVATAR_ROW = {
    label: "Avatar",
    description: "Shown as your initials across the app.",
} as const;

export const THEME_ROW = {
    label: "Theme",
    description: "Follows your device when set to System.",
} as const;

export const BIO_MAX = 160;

export const SETTINGS_TAB_LABELS = {
    profile: PROFILE_SECTION.title,
    contact: "Contact",
    region: "Language and region",
    password: SECURITY_SECTION.title,
    appearance: APPEARANCE_SECTION.title,
    session: "Session",
} as const;

export const SAVED_HOLD_MS = 1100;

export const DRAFT_DEBOUNCE_MS = 400;

export const LOCAL_PREFS_KEY = "anypay.settings.prefs";

export const PROFILE_DRAFT_KEY = "anypay.settings.draft";

export const SESSION_SECTION = {
    title: "Session",
    description: "You are signed in on this device.",
    rowLabel: "This device",
    rowLine: "Ends your session here and takes you to the home page.",
    pending: "Logging out…",
    failed: "We couldn't reach the server. Close this tab to end the session.",
} as const;
