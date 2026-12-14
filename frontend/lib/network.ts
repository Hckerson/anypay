export const subscribeOnline = (notify: () => void) => {
    addEventListener("online", notify);
    addEventListener("offline", notify);
    return () => {
        removeEventListener("online", notify);
        removeEventListener("offline", notify);
    };
};

export const readOnline = () => navigator.onLine;

export const readServerOnline = () => true;
