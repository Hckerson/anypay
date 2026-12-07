import Attribution from "@/components/buyer-flow/common/attribution";
import TokenOptionRow from "@/components/buyer-flow/pay/token-option-row";
import Card from "@/components/buyer-flow/ui/card";
import type { TokenOption } from "@/lib/buyer-flow/types/contracts";

export default function TokenOptions({ connected, loading, error, tokens, selectedMint, acknowledged, simulationMode, onSelect, onAcknowledge }: { connected: boolean; loading: boolean; error: boolean; tokens: TokenOption[]; selectedMint?: string; acknowledged: boolean; simulationMode: boolean; onSelect: (token: TokenOption) => void; onAcknowledge: (value: boolean) => void }) {
    const selected = tokens.find((token) => token.mint === selectedMint);
    return (
        <Card className="checkout-selection" eyebrow={simulationMode ? "Payment simulation" : "Payment options"} title={simulationMode ? "Preview token selection" : "Choose a token"} action={<Attribution source="geckoterminal" simulated={simulationMode} />}>
            {!connected && (
                <div className="empty-state">
                    <strong>Connect a wallet to continue</strong>
                    <p>{simulationMode ? "Available payment options will appear here. This preview does not move funds." : "Connect to load payment options from the API."}</p>
                </div>
            )}
            {connected && loading && (
                <div className="empty-state">
                    <strong>Checking payment options…</strong>
                    <p>{simulationMode ? "These are simulated options and do not use devnet funds." : "Loading eligible options from the API."}</p>
                </div>
            )}
            {connected && error && (
                <div className="empty-state">
                    <strong>Payment options are unavailable</strong>
                    <p>Retry the wallet scan to try again. No wallet action was requested.</p>
                </div>
            )}
            {connected && !loading && !error && !tokens.some((token) => token.coverable) && (
                <div className="empty-state">
                    <strong>{simulationMode ? "No preview token can cover this bill" : "No eligible token can cover this bill"}</strong>
                    <p>{simulationMode ? "These demo balances are simulated. No devnet funds are needed or used." : "Try another wallet or contact the merchant."}</p>
                </div>
            )}
            {connected && !loading && !error && tokens.length > 0 && (
                <fieldset className="token-list">
                    <legend className="sr-only">Choose a token to pay with</legend>
                    {tokens.map((token) => (
                        <TokenOptionRow key={token.mint} token={token} selected={selectedMint === token.mint} onSelect={() => onSelect(token)} />
                    ))}
                </fieldset>
            )}
            {selected?.safety === "risky" && (
                <label className="acknowledgement">
                    <input type="checkbox" checked={acknowledged} onChange={(event) => onAcknowledge(event.target.checked)} />
                    <span>
                        <strong>I understand this token is risky to use</strong>
                        <small>The price may move and this payment may cost more than expected.</small>
                    </span>
                </label>
            )}
            <p className="ranking-note">{simulationMode ? "Demo balances, prices, and safety details are simulated and don’t represent your connected wallet or a live quote." : "Token availability and safety information are provided by the configured API."}</p>
        </Card>
    );
}
