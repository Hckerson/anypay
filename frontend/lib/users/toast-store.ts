import { USERS_TOAST_MS } from "@/lib/users/constants";

export type BarToast = { id: number; text: string; tone: "done" | "failed" };

let current: BarToast | null = null;
let counter = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const publish = (next: BarToast | null) => {
    current = next;
    listeners.forEach((notify) => notify());
};

export const sayUsers = (text: string, tone: BarToast["tone"] = "done") => {
    counter += 1;
    clearTimeout(timer);
    publish({ id: counter, text, tone });
    timer = setTimeout(() => publish(null), USERS_TOAST_MS);
};

export const subscribeUsersToast = (notify: () => void) => {
    listeners.add(notify);
    return () => {
        listeners.delete(notify);
    };
};

export const readUsersToast = () => current;

export const readServerUsersToast = (): BarToast | null => null;
