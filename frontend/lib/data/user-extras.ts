import type { UserDevice, UserExtras } from "@/lib/types/users";

export const INVITE_EXPIRY_DAYS = 14;

const TEAMS = ["Operations", "Finance", "Support", "Engineering", "Design", "Growth", "Leadership", "Clients"] as const;

const LOCATIONS = [
    "Lagos, NG", "Abuja, NG", "Accra, GH", "Nairobi, KE", "London, GB", "Berlin, DE", "Toronto, CA", "Porto, PT",
] as const;

const hash = (input: string) => {
    let h = 0;
    for (let i = 0; i < input.length; i++) h = (Math.imul(h, 31) + input.charCodeAt(i)) >>> 0;
    return h;
};

export const userExtras = (id: string): UserExtras => {
    const h = hash(id);
    const teamCount = h % 4;
    return {
        twoFactor: h % 10 < 7,
        teams: Array.from({ length: teamCount }, (_, i) => TEAMS[(h + i * 3) % TEAMS.length]),
        location: h % 13 === 5 ? null : LOCATIONS[h % LOCATIONS.length],
    };
};

export const SAMPLE_DEVICES = [
    { kind: "laptop", name: "MacBook Pro · Chrome", current: true },
    { kind: "phone", name: "iPhone · Safari", current: false },
] as const satisfies readonly Omit<UserDevice, "meta">[];

export const SAMPLE_PHONE_SEEN = "3d ago";

export const SAMPLE_ACTOR = { inviter: "an admin", suspender: "an admin" } as const;
