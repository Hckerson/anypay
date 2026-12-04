"use client";

import type { AvatarSize, Person } from "@/lib/types/team";
import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { PersonAvatar } from "@/components/patterns/team/person-avatar";
import { cn } from "@/lib/utils/cn";

export interface AvatarStackProps {
    className?: string;
    label: string;
    max?: number;
    people: Pick<Person, "avatar" | "id" | "name">[];
    size?: AvatarSize;
}

export function AvatarStack({
    className,
    label,
    max = 4,
    people,
    size = "default",
}: AvatarStackProps) {
    const shown = people.slice(0, max);
    const hidden = people.length - shown.length;

    return (
        <AvatarGroup
            role="list"
            aria-label={label}
            className={cn(size === "sm" && "-space-x-1", className)}
        >
            {shown.map((person) => (
                <PersonAvatar
                    key={person.id}
                    role="listitem"
                    title={person.name}
                    person={person}
                    size={size}
                >
                    <span className="sr-only">{person.name}</span>
                </PersonAvatar>
            ))}
            {hidden > 0 && (
                <AvatarGroupCount role="listitem" className="tabular-nums">
                    <span aria-hidden>+{hidden}</span>
                    <span className="sr-only">and {hidden} more</span>
                </AvatarGroupCount>
            )}
        </AvatarGroup>
    );
}
