import { DesignGroup } from "@/components/design/design-group";
import { DesignSection } from "@/components/design/design-section";
import { TokenLogo } from "@/components/features/token-logo";
import { TokenSafetyMark } from "@/components/features/token-safety-mark";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { NdekoAvatar } from "@/components/ui/ndeko-avatar";
import { StatusTag } from "@/components/ui/status-tag";
import { BADGE_VARIANTS, DESIGN_COPY, EXAMPLE_PEOPLE, SAFETY_LEVELS, TAG_TONES } from "@/lib/design/copy";
import { DESIGN_WRAP } from "@/lib/ui/design-page";
import { identityTile } from "@/lib/ui/identity";

const initials = (name: string) =>
    name
        .split(" ")
        .map((part) => part[0])
        .join("");

const EXAMPLE_TOKENS = ["SOL", "BONK", "JUP"] as const;

export function DesignIdentity() {
    const copy = DESIGN_COPY.sections.identity;
    return (
        <DesignSection id="identity" title={copy.title} note={copy.note}>
            <DesignGroup title="Badge">
                <div className={DESIGN_WRAP}>
                    {BADGE_VARIANTS.map((variant) => (
                        <Badge key={variant} variant={variant}>
                            {variant}
                        </Badge>
                    ))}
                </div>
            </DesignGroup>
            <DesignGroup title="Status tag">
                <div className={DESIGN_WRAP}>
                    {TAG_TONES.map((tone) => (
                        <StatusTag key={tone} state="on" states={{ on: { label: tone, tone } }} />
                    ))}
                </div>
            </DesignGroup>
            <DesignGroup title="Avatar (identity colours) and NdekoAvatar (seeded mesh)">
                <div className={DESIGN_WRAP}>
                    {EXAMPLE_PEOPLE.map((name) => (
                        <Avatar key={name}>
                            <AvatarFallback className={identityTile(name)}>{initials(name)}</AvatarFallback>
                        </Avatar>
                    ))}
                    {EXAMPLE_PEOPLE.map((name) => (
                        <NdekoAvatar key={`mesh-${name}`} seed={name} className="size-8" />
                    ))}
                </div>
            </DesignGroup>
            <DesignGroup title="Token logo fallback and safety mark">
                <div className={DESIGN_WRAP}>
                    {EXAMPLE_TOKENS.map((symbol) => (
                        <TokenLogo key={symbol} symbol={symbol} size="md" />
                    ))}
                    {SAFETY_LEVELS.map((level) => (
                        <span key={level} className="text-caption">
                            <TokenSafetyMark level={level} />
                        </span>
                    ))}
                </div>
            </DesignGroup>
        </DesignSection>
    );
}
