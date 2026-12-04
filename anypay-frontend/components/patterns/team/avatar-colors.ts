const avatarColors = [
    "bg-card bg-linear-to-r from-chart-2/25 to-chart-2/25 text-foreground",
    "bg-card bg-linear-to-r from-chart-3/25 to-chart-3/25 text-foreground",
    "bg-card bg-linear-to-r from-chart-4/25 to-chart-4/25 text-foreground",
    "bg-card bg-linear-to-r from-chart-5/25 to-chart-5/25 text-foreground",
    "bg-card bg-linear-to-r from-chart-1/25 to-chart-1/25 text-foreground",
];

function fnv1a(text: string) {
    let hash = 2_166_136_261;
    for (const char of text)
        hash = Math.imul(hash ^ char.charCodeAt(0), 16_777_619) >>> 0;
    return hash;
}

export function getAvatarColor(name: string) {
    return avatarColors[fnv1a(name) % avatarColors.length];
}

export { initials as getInitials } from "@/lib/utils/initials";
