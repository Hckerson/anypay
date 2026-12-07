import { IconSparkles } from "@tabler/icons-react";
import type { ReactNode } from "react";

export default function InvoiceCreatorShell({ children, simulationMode }: { children: ReactNode; simulationMode: boolean }) {
    return (
        <main className="page-shell">
            <div className="hero-copy">
                <div className="hero-kicker">
                    <IconSparkles size={14} /> {simulationMode ? "Fiat-priced checkout preview" : "Fiat-priced checkout"}
                </div>
                <h1>
                    One bill.
                    <br />
                    <span>Explore token options.</span>
                </h1>
                <p>{simulationMode ? "Preview how a fiat-priced Solana checkout could work. No payment is signed or sent." : "Create an invoice through the configured API. Live wallet transaction signing is not enabled yet."}</p>
                <div className="trust-strip">
                    <span>{simulationMode ? "60s quote preview" : "60s quote"}</span>
                    <span>Read-only wallet connect</span>
                    <span>{simulationMode ? "No funds move" : "Payment signing unavailable"}</span>
                </div>
            </div>
            <div>{children}</div>
        </main>
    );
}
