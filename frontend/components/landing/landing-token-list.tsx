import { TokenIcon } from "@/components/features/token-icon";
import { TokenSafetyMark } from "@/components/features/token-safety-mark";
import { LANDING_SAFETY } from "@/lib/landing/copy";
import { METHOD_NAME } from "@/lib/ui/bill-checkout";
import { identityTile } from "@/lib/ui/identity";
import { LANDING_EXAMPLE_CHIP } from "@/lib/ui/landing";

export function LandingTokenList() {
    return (
        <figure className="flex flex-col gap-(--gaps-sm)">
            <div className="rounded-card border-border bg-card shadow-depth-1 overflow-hidden border">
                <div className="border-border flex items-center justify-between border-b px-(--paddings-md) py-(--paddings-sm)">
                    <span className={LANDING_EXAMPLE_CHIP}>
                        {LANDING_SAFETY.example}
                    </span>
                </div>
                <ul>
                    {LANDING_SAFETY.exampleTokens.map((token) => (
                        <li
                            key={token.name}
                            className="border-border flex items-center gap-3 px-(--paddings-md) py-3 not-last:border-b"
                        >
                            <TokenIcon
                                src={null}
                                tone={identityTile(token.name.slice(-1))}
                            />
                            <span className={`${METHOD_NAME} me-auto min-w-0`}>
                                {token.name}
                            </span>
                            <span className="text-sm">
                                <TokenSafetyMark level={token.level} />
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
            <figcaption className="text-text-muted text-xs">
                {LANDING_SAFETY.exampleCaption}
            </figcaption>
        </figure>
    );
}
