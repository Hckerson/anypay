import { createContext, useContext } from "react";

export type UnsavedGuard = {
    setDirty: (section: string, dirty: boolean) => void;
    guard: (proceed: () => void) => boolean;
};

export const UnsavedContext = createContext<UnsavedGuard>({
    setDirty: () => undefined,
    guard: () => false,
});

export const useUnsavedGuard = () => useContext(UnsavedContext);
