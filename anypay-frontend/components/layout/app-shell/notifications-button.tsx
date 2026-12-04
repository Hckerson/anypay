import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { IconBell } from "@tabler/icons-react";

export interface NotificationsButtonProps {
    className?: string;
    count: number;
    onClick: () => void;
}

export function NotificationsButton({
    className,
    count,
    onClick,
}: NotificationsButtonProps) {
    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={onClick}
            aria-label={
                count > 0 ? `Notifications, ${count} unread` : "Notifications"
            }
            className={cn("relative", className)}
        >
            <IconBell />
            {count > 0 && (
                <span className="bg-primary ring-background absolute top-1.5 right-1.5 size-2 rounded-full ring-2" />
            )}
        </Button>
    );
}
