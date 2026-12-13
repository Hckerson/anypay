import type { UserRole, UserStatus } from "@/lib/types/users";

export type UserPatch = { role?: UserRole; status?: UserStatus };

export type BulkOutcome = { done: string[]; failed: string[] };

export const CANNOT_CHANGE_SELF = "You can't change your own role, status or account here";
