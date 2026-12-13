"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { useAuthCard } from "@/lib/auth/auth-card-context";
import { AUTH_ICON_STROKE, AUTH_PROVIDERS } from "@/lib/auth/constants";
import type { AuthProviderId } from "@/lib/types/auth";
import { AUTH_PROVIDER, AUTH_PROVIDER_ICON, AUTH_PROVIDERS_GROUP } from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

type AuthCardProvidersProps = {
    label: string;
    onProvider?: (provider: AuthProviderId) => void;
};

export function AuthCardProviders({ label, onProvider }: AuthCardProvidersProps) {
    const { chrome, submitting } = useAuthCard();
    return (
        <fieldset className={cn(AUTH_PROVIDERS_GROUP, chrome.groupGap)}>
            <legend className="sr-only">{label}</legend>
            {AUTH_PROVIDERS.map((provider) => (
                <Button
                    key={provider.id}
                    type="button"
                    variant="secondary"
                    disabled={submitting}
                    className={cn(AUTH_PROVIDER, chrome.control)}
                    onClick={() => onProvider?.(provider.id)}
                >
                    <HugeiconsIcon
                        icon={provider.icon}
                        strokeWidth={AUTH_ICON_STROKE}
                        className={AUTH_PROVIDER_ICON}
                        aria-hidden="true"
                    />
                    {provider.label}
                </Button>
            ))}
        </fieldset>
    );
}
