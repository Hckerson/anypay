"use client";

import Link from "next/link";
import { IconDownload } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import Attribution from "@/components/buyer-flow/common/attribution";
import NetworkDisclosure from "@/components/buyer-flow/common/network-disclosure";
import OnChainProof from "@/components/buyer-flow/receipt/on-chain-proof";
import ReceiptStatus from "@/components/buyer-flow/receipt/receipt-status";
import Reconciliation from "@/components/buyer-flow/receipt/reconciliation";
import { useNetworkMode } from "@/components/buyer-flow/providers/network-provider";
import Button from "@/components/buyer-flow/ui/button";
import Card from "@/components/buyer-flow/ui/card";
import PageLoading from "@/components/buyer-flow/ui/page-loading";
import { useReceipt } from "@/lib/buyer-flow/hooks/use-payment";

export default function ReceiptView({ id }: { id: string }) {
  const query = useReceipt(id);
  const { setNetwork } = useNetworkMode();
  const [printError, setPrintError] = useState("");
  useEffect(() => {
    if (query.data) setNetwork(query.data.network);
  }, [query.data, setNetwork]);
  function saveReceipt() {
    setPrintError("");
    try {
      window.print();
    } catch {
      setPrintError("Printing is unavailable in this browser. Use your browser’s print menu to save the receipt.");
    }
  }
  if (query.isLoading) return <PageLoading />;
  if (!query.data || query.isError) return <main className="center-shell"><Card className="terminal-card"><h1>Receipt unavailable</h1><p>We couldn’t load this receipt. The payment status has not been changed.</p><Button onClick={() => query.refetch()}>Try again</Button></Card></main>;
  const status = id.includes("partial") ? "partial" : id.includes("unmatched") ? "unmatched" : id.includes("confirming") ? "confirming" : query.data.status;
  const receipt = { ...query.data, status } as const;
  return (
    <main className="receipt-shell">
      <Card className="receipt-ticket ticket">
        <div className="receipt-topline"><Link href="/" className="wordmark wordmark--small"><span>A</span>AnyPay</Link><span>Preview receipt · {id}</span></div>
        <ReceiptStatus status={receipt.status} />
        {(status === "partial" || status === "unmatched") && <div className="notice notice--warning"><strong>{status === "partial" ? "Simulated short payment" : "Simulated mismatch"}</strong><p>{status === "partial" ? "This demo scenario shows a payment below the invoice target. No funds moved." : "This demo scenario shows a transfer that does not match the invoice. No funds moved."}</p></div>}
        <div className="ticket__tear" />
        <section><p className="eyebrow">Amount reconciliation</p><h2>From bill to settlement</h2><Reconciliation receipt={receipt} /></section>
        <div className="ticket__tear" />
        <OnChainProof receipt={receipt} />
        <div className="receipt-foot"><div><NetworkDisclosure network={receipt.network} /><Attribution simulated /></div><Button variant="secondary" icon={<IconDownload size={15} />} onClick={saveReceipt}>Save receipt</Button></div>
        {printError && <p className="field__error" role="alert">{printError}</p>}
      </Card>
      <p className="receipt-help">Simulated preview · no on-chain transaction</p>
    </main>
  );
}
