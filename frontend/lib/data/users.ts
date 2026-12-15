import type { UserResponseDto } from "@/lib/contract/schemas";
import { LOCAL_SESSION_IDENTITY } from "@/lib/auth/constants";

export const USER_SAMPLE_COUNT = 143;

const MINUTE_MS = 60_000;

const DAY_MINUTES = 1440;

const FIRST_NAMES = [
    "Maya", "Owen", "Priya", "Jonas", "Camila", "Theo", "Hana", "Dev", "Rosa", "Sam", "Lena", "Felix",
    "Ama", "Chidi", "Zainab", "Kofi", "Ngozi", "Tunde", "Aisha", "Emeka", "Yaw", "Fatima", "Musa", "Adaeze",
] as const;

const LAST_NAMES = [
    "Lindgren", "Adeyemi", "Natarajan", "Weber", "Reyes", "Laurent", "Sato", "Malhotra", "Ferreira", "Okoro",
    "Brandt", "Mensah", "Okafor", "Bello", "Boateng", "Eze", "Balogun", "Mohammed", "Nwosu", "Asante",
] as const;

const DOMAINS = ["larkfield.studio", "northpine.co", "gmail.com", "kora.ng"] as const;

const BIOS = [null, "Runs the Lagos storefront.", "Freelance designer, paid in USDC.", null] as const;

const pick = <T>(list: readonly T[], index: number): T => list[index % list.length];

const uuidFor = (index: number) => `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`;

const statusFor = (index: number): UserResponseDto["status"] =>
    index % 11 === 7 ? "SUSPENDED" : index % 9 === 4 ? "PENDING" : "ACTIVE";

const activeMinutesFor = (index: number, status: UserResponseDto["status"]): number | null =>
    status === "PENDING" ? null : [3, 42, 180, DAY_MINUTES, 300, 4320, 15, 64800, 10080, 95, 2880][index % 11] + index;

const isoAgo = (now: number, minutes: number) => new Date(now - minutes * MINUTE_MS).toISOString();

const sampleUser = (index: number, now: number): UserResponseDto => {
    const first = pick(FIRST_NAMES, index);
    const last = pick(LAST_NAMES, index * 7 + 3);
    const status = statusFor(index);
    const active = activeMinutesFor(index, status);
    const joinedMinutes = (USER_SAMPLE_COUNT - index) * 2 * DAY_MINUTES + index * 37;
    return {
        id: uuidFor(index),
        fullName: `${first} ${last}`,
        email: `${first}.${last}${index}@${pick(DOMAINS, index * 3)}`.toLowerCase(),
        walletAddress: null,
        phoneNumber: index % 3 === 0 ? `+234 80${String(10_000_000 + index * 7919).slice(0, 8)}` : null,
        avatar: null,
        bio: pick(BIOS, index),
        role: index % 6 === 1 ? "ADMIN" : "USER",
        status,
        createdAt: isoAgo(now, joinedMinutes),
        updatedAt: isoAgo(now, Math.min(joinedMinutes, active ?? joinedMinutes)),
        lastActive: active === null ? null : isoAgo(now, active),
    };
};

const currentAdmin = (now: number): UserResponseDto => ({
    id: LOCAL_SESSION_IDENTITY.sub,
    fullName: "Ada Obi",
    email: LOCAL_SESSION_IDENTITY.email,
    walletAddress: null,
    phoneNumber: "+234 803 555 0142",
    avatar: null,
    bio: "Runs AnyPay operations.",
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: isoAgo(now, 400 * DAY_MINUTES),
    updatedAt: isoAgo(now, 2),
    lastActive: isoAgo(now, 2),
});

export const sampleUsers = (now: number): UserResponseDto[] => [
    currentAdmin(now),
    ...Array.from({ length: USER_SAMPLE_COUNT - 1 }, (_, index) => sampleUser(index + 1, now)),
];
