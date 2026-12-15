import type { SortOrder, UserResponseDto, UserSort } from "@/lib/contract/schemas";

export type UserRole = UserResponseDto["role"];

export type UserStatus = UserResponseDto["status"];

export type UserActivityKind = "signin" | "role" | "key" | "join" | "invite" | "suspend" | "2fa";

export type UserActivity = { kind: UserActivityKind; text: string; when: string };

export type UserDeviceKind = "laptop" | "phone";

export type UserDevice = { kind: UserDeviceKind; name: string; meta: string; current: boolean };

export type UserExtras = {
    twoFactor: boolean;
    teams: string[];
    location: string | null;
};

export type ConsoleUser = UserResponseDto &
    UserExtras & {
        minutesSinceActive: number | null;
        joined: string;
        updated: string;
        activity: UserActivity[];
        devices: UserDevice[];
    };

export type UsersStatusTab = "all" | UserStatus;

export type UsersQuery = {
    offset: number;
    limit: number;
    q: string;
    roles: UserRole[];
    status?: UserStatus;
    sort: UserSort;
    order: SortOrder;
    noTwoFactor: boolean;
};

export type UsersPage = { users: ConsoleUser[]; total: number };

export type UsersStats = {
    total: number;
    admins: number;
    active: number;
    pending: number;
    suspended: number;
    twoFactorPct: number;
    withoutTwoFactor: number;
};

export type Loaded<T> = { ok: true; data: T } | { ok: false; message: string };

export type UserLookup = Loaded<ConsoleUser> | null;

export type SelfChangeKind = "demote" | "SUSPENDED" | "PENDING";

export type UserRowActions = {
    view: (id: string) => void;
    resend: () => void;
    role: (user: ConsoleUser, role: UserRole) => void;
    status: (user: ConsoleUser, status: UserStatus) => void;
    remove: (ids: string[]) => void;
    select: (id: string, on: boolean) => void;
};
