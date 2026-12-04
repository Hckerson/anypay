import type { AppUser } from "@/lib/types/app-shell";

export function UserSummary({ user }: { user: AppUser }) {
    return (
        <span className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{user.name}</span>
            <span className="truncate text-xs">{user.email}</span>
        </span>
    );
}
