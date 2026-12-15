import type { SelfChangeKind, UserRole, UserStatus } from "@/lib/types/users";

export type UserPatch = { role?: UserRole; status?: UserStatus };

export type BulkOutcome = { done: string[]; failed: string[] };

export const CANNOT_CHANGE_SELF = "You can't change your own role, status or account here";

export const NOT_FOUND_STATUS = 404;

export const selfChangeKind = (self: boolean, current: { role: UserRole; status: UserStatus }, patch: UserPatch): SelfChangeKind | null => {
    if (!self) return null;
    if (patch.role === "USER" && current.role === "ADMIN") return "demote";
    if (patch.status && patch.status !== "ACTIVE" && patch.status !== current.status) return patch.status;
    return null;
};
