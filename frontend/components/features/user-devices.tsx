import { HugeiconsIcon } from "@hugeicons/react";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { UserDevice } from "@/lib/types/users";
import { DEVL_DEVICE_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";

export function UserDevices({ devices }: { devices: UserDevice[] }) {
    return (
        <section className="flex flex-col gap-2">
            <h3 className="text-caption font-medium text-muted-foreground">{USERS_COPY.drawer.devices}</h3>
            <ul className="divide-y divide-foreground/8 dark:divide-foreground/6 rounded-card border border-foreground/8 dark:border-foreground/6">
                {devices.map((device) => (
                    <li key={device.name} className="flex items-center gap-3 px-3 py-2.5">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
                            <HugeiconsIcon icon={DEVL_DEVICE_ICONS[device.kind]} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-caption font-medium">{device.name}</span>
                            <span className="truncate text-caption text-muted-foreground tabular-nums">{device.meta}</span>
                        </span>
                        {device.current ? <span className="text-caption text-success">{USERS_COPY.drawer.activeNow}</span> : null}
                    </li>
                ))}
            </ul>
        </section>
    );
}
