"use client";

import { Amount } from "@/components/common/amount";
import { TokenLogo } from "@/components/common/token-logo";
import { PreviewSafetyCell } from "@/components/features/pay/preview-safety-cell";
import { Button } from "@/components/ui/button";
import type { TokenOptionDto } from "@/lib/contract/schemas";
import { usePreviewSafety } from "@/lib/hooks/use-preview-safety";
import { PREVIEW_COPY } from "@/lib/pay/picker-constants";
import { microToCents, tokenLabel } from "@/lib/pay/picker";

type PreviewTokenTableProps = { tokens: TokenOptionDto[] };

const HEAD =
    "px-(--paddings-sm) py-(--paddings-xs) text-caption font-medium text-text-secondary";
const CELL = "px-(--paddings-sm) py-(--paddings-sm) align-top";

export function PreviewTokenTable({ tokens }: PreviewTokenTableProps) {
    const safety = usePreviewSafety(tokens.map((token) => token.mint));

    return (
        <div className="flex flex-col gap-(--gaps-md)">
            <div className="border-border bg-card overflow-x-auto rounded-lg border">
                <table className="w-full border-collapse text-sm">
                    <caption className="sr-only">
                        {PREVIEW_COPY.caption}
                    </caption>
                    <thead className="border-border border-b">
                        <tr>
                            <th scope="col" className={`${HEAD} text-start`}>
                                {PREVIEW_COPY.columns.token}
                            </th>
                            <th scope="col" className={`${HEAD} text-start`}>
                                {PREVIEW_COPY.columns.safety}
                            </th>
                            <th
                                scope="col"
                                className={`${HEAD} text-end max-md:hidden`}
                            >
                                {PREVIEW_COPY.columns.balance}
                            </th>
                            <th scope="col" className={`${HEAD} text-end`}>
                                {PREVIEW_COPY.columns.value}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-border divide-y">
                        {tokens.map((token, index) => {
                            const label = tokenLabel(
                                token.symbol,
                                token.name,
                                token.mint,
                            );
                            const balance = (
                                <Amount
                                    value={token.balanceBaseUnits}
                                    kind="token"
                                    decimals={token.decimals}
                                    symbol={token.symbol ?? undefined}
                                    size="sm"
                                    className="text-text-secondary justify-end"
                                />
                            );
                            return (
                                <tr
                                    key={token.mint}
                                    className="h-row [content-visibility:auto]"
                                >
                                    <th
                                        scope="row"
                                        className={`${CELL} text-start font-normal`}
                                    >
                                        <span className="flex min-w-0 items-center gap-(--gaps-sm)">
                                            <TokenLogo
                                                src={token.logoUrl}
                                                symbol={label}
                                                size="sm"
                                                decorative
                                            />
                                            <span className="flex min-w-0 flex-col">
                                                <span className="text-text truncate font-medium">
                                                    {label}
                                                </span>
                                                {token.name &&
                                                token.name !== label ? (
                                                    <span
                                                        className="text-caption text-text-secondary truncate"
                                                        title={token.name}
                                                    >
                                                        {token.name}
                                                    </span>
                                                ) : null}
                                            </span>
                                        </span>
                                    </th>
                                    <td className={CELL}>
                                        <PreviewSafetyCell
                                            result={safety.results[index]}
                                            requested={safety.requested.has(
                                                token.mint,
                                            )}
                                            label={label}
                                            onCheck={() =>
                                                safety.check(token.mint)
                                            }
                                        />
                                    </td>
                                    <td
                                        className={`${CELL} text-end max-md:hidden`}
                                    >
                                        {balance}
                                    </td>
                                    <td className={`${CELL} text-end`}>
                                        <span className="flex flex-col items-end">
                                            <Amount
                                                value={microToCents(
                                                    token.valueUsdMicro,
                                                )}
                                                kind="fiat"
                                                currency="USD"
                                                size="sm"
                                                className="justify-end"
                                            />
                                            <span className="md:hidden">
                                                {balance}
                                            </span>
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {safety.hasMore ? (
                <Button
                    size="sm"
                    emphasis="outline"
                    tone="neutral"
                    className="self-start"
                    onClick={safety.checkNext}
                >
                    {PREVIEW_COPY.checkNext}
                </Button>
            ) : null}
        </div>
    );
}
