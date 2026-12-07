"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NetworkControl from "@/components/buyer-flow/common/network-control";
import WalletControl from "@/components/buyer-flow/pay/wallet-control";

export default function PublicHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <Link href="/" className="wordmark" aria-label="AnyPay home"><span>A</span>AnyPay</Link>
      <div className="header-actions">
        <NetworkControl interactive={pathname === "/"} />
        <WalletControl compact />
      </div>
    </header>
  );
}
