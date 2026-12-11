import type { ReactNode } from "react";
import { MAIN_CONTENT_ID } from "@/lib/constants";

type StatusScreenProps = {
    title: string;
    body: string;
    action: ReactNode;
};

export function StatusScreen({ title, body, action }: StatusScreenProps) {
    return (
        <main
            id={MAIN_CONTENT_ID}
            tabIndex={-1}
            className="bg-background text-text grid min-h-dvh place-items-center p-6"
        >
            <div className="flex max-w-prose flex-col items-start gap-4">
                <h1 className="font-display text-h3">{title}</h1>
                <p className="text-text-secondary text-base">{body}</p>
                {action}
            </div>
        </main>
    );
}
