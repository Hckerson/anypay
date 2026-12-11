"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { QUERY_DEFAULTS } from "@/lib/constants";

export const QueryProvider = ({ children }: { children: ReactNode }) => {
    const [client] = useState(
        () => new QueryClient({ defaultOptions: QUERY_DEFAULTS }),
    );

    return (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
};
