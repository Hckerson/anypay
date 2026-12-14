import { GithubIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { NdekoButton } from "@/components/ui/ndeko-button";
import { SOCIAL_LINKS } from "@/lib/site/constants";

const ICONS = { github: GithubIcon } as const;

export function FooterSocial() {
    return (
        <ul className="-ms-2 flex items-center gap-1 sm:ms-0">
            {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                    <NdekoButton
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground"
                        aria-label={link.label}
                        nativeButton={false}
                        render={<a href={link.href} />}
                    >
                        <HugeiconsIcon icon={ICONS[link.icon]} />
                    </NdekoButton>
                </li>
            ))}
        </ul>
    );
}
