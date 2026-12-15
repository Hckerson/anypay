"use client";

import { Drawer } from "@base-ui/react/drawer";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { UserActivity } from "@/components/features/user-activity";
import { UserAvatar } from "@/components/features/user-avatar";
import { UserDetailActions } from "@/components/features/user-detail-actions";
import { UserDetailFacts } from "@/components/features/user-detail-facts";
import { UserDevices } from "@/components/features/user-devices";
import { UserRoleMenu } from "@/components/features/user-role-menu";
import { UserStatusTag } from "@/components/features/user-status-tag";
import { Button } from "@/components/ui/button";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import { USERS_COPY, userRoute } from "@/lib/dashboard/constants";
import type { ConsoleUser, UserRowActions } from "@/lib/types/users";
import { DEVL_DRAWER_SPRING, DEVL_PANEL_SHADOW, DEVL_SCRIM } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { USERS_DETAIL_PARAM } from "@/lib/users/constants";
import { userContact, userLabel } from "@/lib/users/format";
import { cn } from "@/lib/utils/cn";

type UserDetailDrawerProps = { user: ConsoleUser | null; self: boolean; reduce: boolean; actions: UserRowActions; onClose: () => void };

const fade = { duration: MOTION_DURATION.normal, ease: MOTION_EASE.out };

export function UserDetailDrawer({ user, self, reduce, actions, onClose }: UserDetailDrawerProps) {
    const [shown, setShown] = useState(user);
    if (user && user !== shown) setShown(user);
    const copy = USERS_COPY.drawer;
    const list = new URLSearchParams(useSearchParams().toString());
    list.delete(USERS_DETAIL_PARAM);
    return (
        <Drawer.Root open={Boolean(user)} onOpenChange={(open) => (open ? undefined : onClose())} swipeDirection="right">
            <AnimatePresence>
                {user && shown ? (
                    <Drawer.Portal keepMounted>
                        <Drawer.Backdrop render={<motion.div className={DEVL_SCRIM} animate={{ opacity: 1 }} exit={{ opacity: 0 }} initial={{ opacity: 0 }} transition={fade} />} />
                        <Drawer.Viewport className="fixed inset-0 z-(--z-indices-modal) flex justify-end">
                            <Drawer.Popup
                                aria-label={copy.label(userLabel(shown))}
                                className={cn("flex h-full w-full max-w-[420px] flex-col border-l border-border bg-background outline-none", DEVL_PANEL_SHADOW)}
                                render={
                                    <motion.div
                                        animate={{ x: 0 }}
                                        exit={{ x: "100%", transition: fade }}
                                        initial={{ x: "100%" }}
                                        transition={reduce ? { duration: 0 } : DEVL_DRAWER_SPRING}
                                    />
                                }
                            >
                                <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
                                    <span className="text-caption font-medium text-muted-foreground">{copy.title}</span>
                                    <span className="-me-2 flex items-center gap-1">
                                        <Button render={<Link href={userRoute(shown.id, list.toString())} />} size="xs" variant="ghost">
                                            {copy.profile}
                                            <HugeiconsIcon icon={DEVL_ICONS.open} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
                                        </Button>
                                        <Drawer.Close aria-label={copy.close} render={<Button size="icon-xs" variant="ghost" />}>
                                            <HugeiconsIcon icon={DEVL_ICONS.close} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
                                        </Drawer.Close>
                                    </span>
                                </div>
                                <div className="min-h-0 flex-1 overflow-y-auto">
                                    <div className="flex flex-col gap-6 p-5">
                                        <div className="flex items-center gap-4">
                                            <UserAvatar user={shown} size={14} />
                                            <div className="flex min-w-0 flex-col gap-1">
                                                <Drawer.Title className="truncate font-heading text-h4 font-semibold">{userLabel(shown)}</Drawer.Title>
                                                <span className="truncate text-muted-foreground">{shown.fullName ? userContact(shown) : USERS_COPY.table.notJoined}</span>
                                                <span className="flex items-center gap-2">
                                                    <UserRoleMenu user={shown} self={self} onChange={(role) => actions.role(shown, role)} />
                                                    <UserStatusTag status={shown.status} />
                                                </span>
                                            </div>
                                        </div>
                                        <UserDetailFacts user={shown} />
                                        {shown.status === "ACTIVE" ? <UserDevices devices={shown.devices} /> : null}
                                        <UserActivity activity={shown.activity} reduce={reduce} />
                                    </div>
                                </div>
                                {self ? null : <UserDetailActions user={shown} actions={actions} />}
                            </Drawer.Popup>
                        </Drawer.Viewport>
                    </Drawer.Portal>
                ) : null}
            </AnimatePresence>
        </Drawer.Root>
    );
}
