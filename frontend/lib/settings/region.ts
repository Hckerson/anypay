import type { ChoiceOption, LocalPrefs, TimeFormat, WeekStart } from "@/lib/types/settings";

export const LANGUAGES = [
    { value: "en-GB", label: "English (United Kingdom)" },
    { value: "en-US", label: "English (United States)" },
    { value: "fr-FR", label: "Français" },
    { value: "pt-PT", label: "Português" },
    { value: "sw", label: "Kiswahili" },
];

export const TIME_ZONES = [
    { value: "africa-lagos", label: "Lagos, West Africa Time" },
    { value: "africa-kinshasa", label: "Kinshasa, West Africa Time" },
    { value: "europe-london", label: "London, Greenwich Mean Time" },
    { value: "europe-paris", label: "Paris, Central European Time" },
    { value: "america-new-york", label: "New York, Eastern Time" },
    { value: "asia-tokyo", label: "Tokyo, Japan Standard Time" },
];

export const WEEK_STARTS: ChoiceOption<WeekStart>[] = [
    { value: "monday", label: "Monday" },
    { value: "sunday", label: "Sunday" },
];

export const TIME_FORMATS: ChoiceOption<TimeFormat>[] = [
    { value: "24h", label: "24-hour" },
    { value: "12h", label: "12-hour" },
];

export const TIME_FORMAT_SAMPLE: Record<TimeFormat, string> = {
    "24h": "A meeting at half past two shows as 14:30",
    "12h": "A meeting at half past two shows as 2:30 PM",
};

export const DEFAULT_PREFS: LocalPrefs = {
    photo: "",
    username: "",
    title: "",
    showEmail: true,
    language: "en-GB",
    timeZone: "africa-lagos",
    weekStart: "monday",
    timeFormat: "24h",
};

export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;

export const PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"];

export const NAME_MAX_LENGTH = 60;

export const USERNAME_MAX_LENGTH = 24;
