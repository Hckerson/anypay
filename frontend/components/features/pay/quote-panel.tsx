import { Amount } from "@/components/common/amount";
import { CoinGeckoAttribution } from "@/components/common/coin-gecko-attribution";
import { TokenLogo } from "@/components/common/token-logo";
import { Badge } from "@/components/ui/badge";
import { FIGURE_LABEL_CLASS, FIGURE_ROW_CLASS } from "@/lib/pay/classes";
import { PAY_COPY } from "@/lib/pay/pay-copy";
import { totalUsdcOf, type QuoteLine } from "@/lib/pay/quote-lines";

type QuotePanelProps = {
    lines: QuoteLine[];
    sponsored: boolean;
    reimbursementUsdcMinor: string | null;
};

export function QuotePanel({
    lines,
    sponsored,
    reimbursementUsdcMinor,
}: QuotePanelProps) {
    return (
        <div className="flex flex-col gap-(--gaps-md)">
            <div className="flex flex-col gap-(--gaps-sm)">
                <span className={FIGURE_LABEL_CLASS}>{PAY_COPY.youPay}</span>
                <ul className="flex flex-col gap-(--gaps-sm)">
                    {lines.map((line) => (
                        <li key={line.mint} className={FIGURE_ROW_CLASS}>
                            <span className="flex min-w-0 items-center gap-(--gaps-sm)">
                                <TokenLogo
                                    src={line.logoUrl}
                                    symbol={line.symbol}
                                    size="sm"
                                    decorative
                                />
                                <span className="truncate font-medium">
                                    {line.symbol}
                                </span>
                            </span>
                            <Amount
                                value={line.inBaseUnits}
                                kind="token"
                                decimals={line.decimals}
                                symbol={line.symbol}
                                size="lg"
                            />
                        </li>
                    ))}
                </ul>
            </div>
            <div className={FIGURE_ROW_CLASS}>
                <span className={FIGURE_LABEL_CLASS}>
                    {PAY_COPY.merchantGets}
                </span>
                <Amount value={totalUsdcOf(lines)} kind="usdc" />
            </div>
            {sponsored ? (
                <div className="flex flex-col gap-(--gaps-xs)">
                    <Badge variant="info" className="self-start">
                        {PAY_COPY.feeCovered}
                    </Badge>
                    {reimbursementUsdcMinor ? (
                        <div className={FIGURE_ROW_CLASS}>
                            <span className={FIGURE_LABEL_CLASS}>
                                {PAY_COPY.feeRepaid}
                            </span>
                            <Amount
                                value={reimbursementUsdcMinor}
                                kind="usdc"
                                size="sm"
                            />
                        </div>
                    ) : null}
                </div>
            ) : null}
            <CoinGeckoAttribution />
        </div>
    );
}
