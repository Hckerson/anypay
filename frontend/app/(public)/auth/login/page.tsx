import type { Metadata } from "next";
import {
    EmptyState,
    EmptyStateActions,
    EmptyStateContent,
    EmptyStateDescription,
    EmptyStateHeader,
    EmptyStateTitle,
} from "@/components/patterns/empty-state";
import { WalletProvider } from "@/components/providers/wallet-provider";
import { WalletSignIn } from "@/components/sections/wallet-sign-in";
import { SITE_NOTICE_FRAME } from "@/lib/ui/site-notice";
import { DEFAULT_NETWORK } from "@/lib/wallet/config";
import { WALLET_SIGN_IN_COPY } from "@/lib/wallet/connect-copy";

export const metadata: Metadata = { title: WALLET_SIGN_IN_COPY.pageTitle, robots: { index: false, follow: false } };

export default function SignInPage() {
    return (
        <div className={SITE_NOTICE_FRAME}>
            <EmptyState variant="card">
                <EmptyStateContent>
                    <EmptyStateHeader>
                        <EmptyStateTitle aria-level={1}>{WALLET_SIGN_IN_COPY.heading}</EmptyStateTitle>
                        <EmptyStateDescription>{WALLET_SIGN_IN_COPY.line}</EmptyStateDescription>
                    </EmptyStateHeader>
                    <EmptyStateActions>
                        <WalletProvider network={DEFAULT_NETWORK}>
                            <WalletSignIn />
                        </WalletProvider>
                    </EmptyStateActions>
                </EmptyStateContent>
            </EmptyState>
        </div>
    );
}
