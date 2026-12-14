"use client";

import { createContext, useContext } from "react";
import type { AuthCardChrome, AuthCardStatus, AuthCardVariant } from "@/lib/types/auth";

export type AuthCardContextValue = {
    variant: AuthCardVariant;
    status: AuthCardStatus;
    submitting: boolean;
    chrome: AuthCardChrome;
};

export const AuthCardContext = createContext<AuthCardContextValue | null>(null);

export const useAuthCard = (): AuthCardContextValue => {
    const context = useContext(AuthCardContext);
    if (!context) throw new Error("Auth card parts must be used within AuthCard");
    return context;
};
