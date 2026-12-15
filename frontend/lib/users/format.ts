import { shortAddress } from "@/lib/address";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { SAMPLE_ACTOR, SAMPLE_DEVICES, SAMPLE_PHONE_SEEN, userExtras } from "@/lib/data/user-extras";
import type { ConsoleUser, UserActivity, UserDevice, UserExtras } from "@/lib/types/users";
import { dateFormatter } from "@/lib/utils/date-formatter";

const MINUTE_MS = 60_000;

const JOINED_FORMAT: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" };

const { ago: AGO } = USERS_COPY;

export const ago = (minutes: number | null): string => {
    if (minutes === null) return AGO.never;
    if (minutes < 5) return AGO.now;
    if (minutes < 60) return AGO.minutes(minutes);
    if (minutes < 1440) return AGO.hours(Math.floor(minutes / 60));
    if (minutes < 2880) return AGO.yesterday;
    return AGO.days(Math.floor(minutes / 1440));
};

type UserContact = Pick<UserResponseDto, "email"> & { walletAddress?: string | null };

type UserIdentity = Pick<UserResponseDto, "fullName"> & UserContact;

export const userContact = (user: UserContact): string =>
    user.email ?? (user.walletAddress ? shortAddress(user.walletAddress) : "");

export const userInitials = (user: UserIdentity): string =>
    (user.fullName || userContact(user))
        .replace(/@.*/, "")
        .split(/[\s._-]+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

export const userLabel = (user: UserIdentity) => user.fullName || userContact(user);

const activityFor = (user: UserResponseDto, extras: UserExtras, minutes: number | null, joined: string): UserActivity[] => {
    if (user.status === "PENDING") return [{ kind: "invite", text: `Invite sent by ${SAMPLE_ACTOR.inviter}`, when: joined }];
    const where = extras.location ?? "an unknown location";
    return [
        ...(minutes === null ? [] : [{ kind: "signin" as const, text: `Signed in from ${where}`, when: ago(minutes) }]),
        ...(user.status === "SUSPENDED" ? [{ kind: "suspend" as const, text: `Suspended by ${SAMPLE_ACTOR.suspender}`, when: joined }] : []),
        ...(extras.twoFactor ? [{ kind: "2fa" as const, text: "Turned on two-factor authentication", when: joined }] : []),
        { kind: "join", text: `Joined from an invite by ${SAMPLE_ACTOR.inviter}`, when: joined },
    ];
};

const devicesFor = (extras: UserExtras, minutes: number | null): UserDevice[] => {
    const where = extras.location ?? "Unknown";
    return SAMPLE_DEVICES.map((device) => ({
        ...device,
        meta: `${where} · ${device.current ? ago(minutes) : SAMPLE_PHONE_SEEN}`,
    }));
};

export const toConsoleUser = (user: UserResponseDto, now: number): ConsoleUser => {
    const extras = userExtras(user.id);
    const minutes = user.lastActive === null ? null : Math.max(0, Math.round((now - Date.parse(user.lastActive)) / MINUTE_MS));
    const joined = dateFormatter(user.createdAt, JOINED_FORMAT);
    return {
        ...user,
        ...extras,
        minutesSinceActive: user.status === "PENDING" ? null : minutes,
        joined,
        updated: dateFormatter(user.updatedAt, JOINED_FORMAT),
        activity: activityFor(user, extras, minutes, joined),
        devices: devicesFor(extras, minutes),
    };
};
