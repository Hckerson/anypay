import { useSyncExternalStore } from "react";
import { readServerUsersToast, readUsersToast, sayUsers, subscribeUsersToast } from "@/lib/users/toast-store";

export type { BarToast } from "@/lib/users/toast-store";

export const useBarToast = () => ({
    toast: useSyncExternalStore(subscribeUsersToast, readUsersToast, readServerUsersToast),
    say: sayUsers,
});
