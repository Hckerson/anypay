"use client";

import { IconX } from "@tabler/icons-react";
import {
    ActivityTime,
    MarkAllReadButton,
    UnreadDot,
} from "@/components/patterns/activity-feed";
import { Button } from "@/components/ui/button";
import { CLOSE_LABEL } from "@/lib/constants";
import { NOTIFICATIONS_COPY } from "@/lib/shell/constants";
import type { ShellNotification } from "@/lib/types/app-shell-01";
import { cn } from "@/lib/utils/cn";

export interface NotificationsPanelProps {
    notifications: ShellNotification[];
    now: Date;
    onClose: () => void;
    onMarkAllRead: () => void;
}

export function NotificationsPanel({
    notifications,
    now,
    onClose,
    onMarkAllRead,
}: NotificationsPanelProps) {
    const unread = notifications.some((item) => !item.read);

    return (
        <div className="flex h-full flex-col">
            <div className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
                <h2 className="text-sm font-medium">
                    {NOTIFICATIONS_COPY.title}
                </h2>
                <MarkAllReadButton
                    className="ml-auto"
                    disabled={!unread}
                    onClick={onMarkAllRead}
                />
                <Button
                    aria-label={CLOSE_LABEL}
                    onClick={onClose}
                    size="icon-sm"
                    variant="ghost"
                >
                    <IconX />
                </Button>
            </div>
            {notifications.length === 0 ? (
                <p className="text-muted-foreground p-4 text-sm">
                    {NOTIFICATIONS_COPY.empty}
                </p>
            ) : (
                <ul className="flex-1 overflow-y-auto">
                    {notifications.map((item) => (
                        <li
                            key={item.id}
                            className="flex items-start gap-3 border-b px-4 py-3"
                        >
                            <UnreadDot
                                className={cn("mt-2", item.read && "invisible")}
                            />
                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <p className="text-sm font-medium">
                                    {item.title}
                                </p>
                                <p className="text-muted-foreground text-sm text-pretty">
                                    {item.body}
                                </p>
                                <ActivityTime date={item.at} now={now} />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
