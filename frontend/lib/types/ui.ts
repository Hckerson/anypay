export type SegmentedControlSize = "sm" | "default" | "lg";

export type ThemeChipLabels = { theme?: string; system?: string; light?: string; dark?: string };

export type AccountMenuItem = {
    label: string;
    icon?: import("react").ReactNode;
    href?: string;
    external?: boolean;
    onSelect?: () => void;
};

export type SizeAxis = "height" | "width" | "both";
