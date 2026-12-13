let open = false;
const listeners = new Set<() => void>();

export const setCreateOpen = (next: boolean) => {
    open = next;
    listeners.forEach((notify) => notify());
};

export const subscribeCreateOpen = (notify: () => void) => {
    listeners.add(notify);
    return () => {
        listeners.delete(notify);
    };
};

export const readCreateOpen = () => open;

export const readServerCreateOpen = () => false;
