"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { UserCreateForm } from "@/components/features/user-create-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogPortal, DialogPrimitive } from "@/components/ui/dialog";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/constants";
import type { UserResponseDto } from "@/lib/contract/schemas";
import { USERS_CREATE_COPY } from "@/lib/dashboard/users-create-copy";
import { DEVL_PANEL_SHADOW, DEVL_SCRIM } from "@/lib/ui/admin-users";
import { DEVL_ICONS, DEVL_ICON_STROKE } from "@/lib/ui/admin-users-icons";
import { cn } from "@/lib/utils/cn";

type UserCreateDialogProps = { open: boolean; reduce: boolean; onOpenChange: (open: boolean) => void; onCreated: (user: UserResponseDto) => void };

const ease = { duration: MOTION_DURATION.normal, ease: MOTION_EASE.out };

export function UserCreateDialog({ open, reduce, onOpenChange, onCreated }: UserCreateDialogProps) {
    const copy = USERS_CREATE_COPY;
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <AnimatePresence>
                {open ? (
                    <DialogPortal keepMounted>
                        <DialogPrimitive.Backdrop render={<motion.div className={DEVL_SCRIM} animate={{ opacity: 1 }} exit={{ opacity: 0 }} initial={{ opacity: 0 }} transition={ease} />} />
                        <DialogPrimitive.Viewport className="@container fixed inset-0 z-(--z-indices-modal) flex items-end justify-center p-3 @2xl:items-start @2xl:pt-20">
                            <DialogPrimitive.Popup
                                className={cn(
                                    "@container flex max-h-full w-full max-w-lg flex-col gap-5 overflow-y-auto rounded-dialog border border-foreground/8 dark:border-foreground/6 bg-popover p-5 text-popover-foreground outline-none",
                                    DEVL_PANEL_SHADOW,
                                )}
                                render={
                                    <motion.div
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE.out } }}
                                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                                        transition={ease}
                                    />
                                }
                            >
                                <div className="flex items-start gap-3">
                                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                        <DialogPrimitive.Title className="font-heading text-lg font-semibold">{copy.title}</DialogPrimitive.Title>
                                        <DialogPrimitive.Description className="text-caption text-pretty text-muted-foreground">{copy.description}</DialogPrimitive.Description>
                                    </div>
                                    <DialogPrimitive.Close aria-label={copy.close} className="-me-2 -mt-1" render={<Button size="icon-xs" variant="ghost" />}>
                                        <HugeiconsIcon icon={DEVL_ICONS.close} strokeWidth={DEVL_ICON_STROKE} aria-hidden="true" />
                                    </DialogPrimitive.Close>
                                </div>
                                <UserCreateForm onCancel={() => onOpenChange(false)} onCreated={onCreated} />
                            </DialogPrimitive.Popup>
                        </DialogPrimitive.Viewport>
                    </DialogPortal>
                ) : null}
            </AnimatePresence>
        </Dialog>
    );
}
