"use client";

import { useAuthCard } from "@/lib/auth/auth-card-context";
import { AUTH_DESCRIPTION, AUTH_TITLE } from "@/lib/ui/auth-card";
import { cn } from "@/lib/utils/cn";

type FormCardHeaderProps = { titleId: string; title: string; description: string };

export function FormCardHeader({ titleId, title, description }: FormCardHeaderProps) {
    const { chrome } = useAuthCard();
    return (
        <header className={chrome.header}>
            <h1 id={titleId} className={cn(AUTH_TITLE, chrome.title)}>
                {title}
            </h1>
            <p className={cn(AUTH_DESCRIPTION, chrome.description)}>{description}</p>
        </header>
    );
}
