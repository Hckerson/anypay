import PublicHeader from "@/components/buyer-flow/common/public-header";
import NetworkProvider from "@/components/buyer-flow/providers/network-provider";
import QueryProvider from "@/components/buyer-flow/providers/query-provider";
import WalletProvider from "@/components/buyer-flow/providers/wallet-provider";
import "@/styles/buyer-flow-tokens.css";
import "@/styles/buyer-flow.css";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="buyer-flow">
          <QueryProvider>
            <WalletProvider>
              <NetworkProvider>
                <div className="app-frame">
                  <PublicHeader />
                  {children}
                  <footer className="site-footer"><span>© {new Date().getFullYear()} AnyPay</span><span>Visual preview · no on-chain transaction is made</span></footer>
                </div>
              </NetworkProvider>
            </WalletProvider>
          </QueryProvider>
        </div>
      </body>
    </html>
  );
}
