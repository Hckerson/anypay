import { USERS_COPY } from "@/lib/dashboard/users-copy";
import { cn } from "@/lib/utils/cn";

export function UserTeams({ teams, all = false }: { teams: string[]; all?: boolean }) {
    if (teams.length === 0) return <span className="text-caption text-muted-foreground">{USERS_COPY.table.noTeams}</span>;
    return (
        <span className={cn("flex min-w-0 items-center gap-1", all && "flex-wrap")}>
            {(all ? teams : teams.slice(0, 2)).map((team) => (
                <span key={team} title={team} className="truncate rounded-md border border-foreground/8 dark:border-foreground/6 px-1.5 py-0.5 text-caption text-muted-foreground">
                    {team}
                </span>
            ))}
            {!all && teams.length > 2 ? <span className="text-caption text-muted-foreground tabular-nums">+{teams.length - 2}</span> : null}
        </span>
    );
}
