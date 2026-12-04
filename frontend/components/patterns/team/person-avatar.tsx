"use client";

import type { ComponentProps } from "react";
import type { AvatarSize, Person } from "@/lib/types/team";
import {
    Avatar,
    AvatarBadge,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import {
    getAvatarColor,
    getInitials,
} from "@/components/patterns/team/avatar-colors";
import { presenceConfig } from "@/components/patterns/team/presence";
import { cn } from "@/lib/utils/cn";

const initialsSize: Record<AvatarSize, string> = {
    default: "text-xs",
    lg: "text-sm",
    sm: "text-xs",
};

export interface PersonAvatarProps extends Omit<
    ComponentProps<typeof Avatar>,
    "size"
> {
    person: Pick<Person, "avatar" | "name" | "presence">;
    showPresence?: boolean;
    size?: AvatarSize;
}

export function PersonAvatar({
    children,
    className,
    person,
    showPresence = false,
    size = "default",
    ...props
}: PersonAvatarProps) {
    return (
        <Avatar aria-hidden size={size} className={className} {...props}>
            {person.avatar && <AvatarImage src={person.avatar} alt="" />}
            <AvatarFallback
                className={cn(
                    "font-medium",
                    initialsSize[size],
                    getAvatarColor(person.name),
                )}
            >
                {getInitials(person.name)}
            </AvatarFallback>
            {showPresence && person.presence && (
                <AvatarBadge
                    className={cn(
                        "ring-background",
                        presenceConfig[person.presence].dot,
                    )}
                />
            )}
            {children}
        </Avatar>
    );
}
