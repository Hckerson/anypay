import { PASSWORD_MIN_LENGTH } from "@/lib/constants";

export const PROFILE_COPY = {
    profileLine: "How you appear across the app.",
    contactTitle: "How we reach you",
    contactLine: "Your email signs you in; your phone stays optional",
    regionTitle: "Language and region",
    regionLine: "Applies to dates and times across the app",
    photo: "Photo",
    photoLine: "PNG, JPEG or WebP under 2 MB, kept in this browser",
    uploadPhoto: "Upload photo",
    removePhoto: "Remove",
    photoType: "Pick a PNG, JPEG or WebP image",
    photoSize: "Pick an image under 2 MB",
    photoStorage: "This browser couldn't keep the image. Try a smaller one",
    nameLine: "Shown in the header and on your account",
    username: "Username",
    usernamePlaceholder: "your-name",
    titleLabel: "Title",
    titleLine: "Shown under your name",
    bioLine: "Two lines on your profile, plain text",
    count: (length: number, max: number) => `${length} of ${max}`,
    notSet: "Not set",
    emailLine: "Used to sign in and for notifications",
    emailChangedLine: "You sign in with the new address as soon as you save",
    phoneLine: "Optional, for urgent questions about your account",
    phonePlaceholder: "+234 803 555 0142",
    showEmail: "Show my email on my profile",
    showEmailLine: "Off keeps it visible to admins only",
    language: "Language",
    languageLine: "Menus, emails and dates",
    timeZone: "Time zone",
    timeZoneLine: "Dates and times follow it",
    weekStart: "Week starts on",
    weekStartLine: "Calendars and weekly figures",
    timeFormat: "Time format",
} as const;

export const PROFILE_ERRORS = {
    username: "Use 3 to 24 lowercase letters, digits or hyphens",
    emailMissing: "Enter the email address you sign in with",
    phone: "Enter a phone number with its country code, such as +234 803 555 0142",
    emailTaken: "That email is already in use. Try another",
    ownProfileOnly: "You can only change your own profile",
    saveFailed: "Your changes weren't saved. Try again",
} as const;

export const UNSAVED_COPY = {
    region: "Unsaved changes",
    dot: "Unsaved changes",
    discard: "Discard",
    saving: "Saving",
    allSaved: "All changes saved",
    changes: (count: number) => (count === 1 ? "1 unsaved change" : `${count} unsaved changes`),
    fix: (count: number) => (count === 1 ? "Fix 1 field to save" : `Fix ${count} fields to save`),
    restored: (count: number) => (count === 1 ? "Restored 1 unsaved change" : `Restored ${count} unsaved changes`),
} as const;

export const PASSWORD_COPY = {
    currentLine: "The one you sign in with now",
    newLine: `Use at least ${PASSWORD_MIN_LENGTH} characters`,
    confirmLine: "Type the new password again",
    submitting: "Updating",
    walletLine: "Your account signs in with a wallet, so it has no password.",
    walletLabel: "Sign-in wallet",
    walletRowLine: "You approve each sign-in in your wallet",
} as const;
