"use client";

import { WalletReadyState } from "@solana/wallet-adapter-base";
import { useWallet } from "@solana/wallet-adapter-react";
import { IconCheck, IconCopy, IconLogout, IconWallet } from "@tabler/icons-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import Button from "@/components/buyer-flow/ui/button";
import WalletModal from "@/components/buyer-flow/pay/wallet-modal";
import { shortenAddress } from "@/lib/buyer-flow/solana/wallet";
import { copyToClipboard } from "@/lib/utils/copy-to-clipboard";

type SupportedWallet = "Phantom" | "Solflare";

export default function WalletControl({ compact = false }: { compact?: boolean }) {
  const { wallets, wallet, publicKey, connected, connecting, select, connect, disconnect } = useWallet();
  const menuId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState<SupportedWallet | null>(null);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");
  const closeModal = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!requested || wallet?.adapter.name !== requested || connected || connecting) return;
    connect().then(() => {
      setRequested(null);
      setMessage("");
      setOpen(false);
    }).catch((reason: unknown) => {
      const text = reason instanceof Error ? reason.message.toLowerCase() : "";
      setRequested(null);
      setMessage(text.includes("reject") || text.includes("cancel") ? "Connection cancelled. You can try again when ready." : "We couldn’t connect. Check that the wallet is unlocked, then retry.");
    });
  }, [requested, wallet, connected, connecting, connect]);

  useEffect(() => {
    if (!open) return;
    wasOpen.current = true;
  }, [open]);

  useEffect(() => {
    if (open || !wasOpen.current) return;
    triggerRef.current?.querySelector("button")?.focus();
    wasOpen.current = false;
  }, [open]);

  const address = publicKey?.toBase58() ?? null;
  const isAvailable = (readyState: WalletReadyState) =>
    readyState === WalletReadyState.Installed || readyState === WalletReadyState.Loadable;

  async function copyAddress() {
    if (!address) return;
    try {
      if (!await copyToClipboard(address)) {
        setMessage("We couldn’t copy the address. Select it to copy manually.");
        return;
      }
      setMessage("");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setMessage("We couldn’t copy the address. Select it to copy manually.");
    }
  }

  function choose(name: SupportedWallet) {
    const candidate = wallets.find((item) => item.adapter.name === name);
    const installed = candidate && isAvailable(candidate.readyState);
    if (!candidate || !installed) {
      setMessage(`${name} was not detected. Install it below, or open this page in the mobile app.`);
      return;
    }
    setMessage("");
    setRequested(name);
    try {
      select(candidate.adapter.name);
    } catch {
      setRequested(null);
      setMessage(`We couldn’t select ${name}. Close this dialog and try again.`);
    }
  }

  async function disconnectWallet() {
    try {
      await disconnect();
      setMessage("");
    } catch {
      setMessage("We couldn’t disconnect the wallet. Check the wallet app and try again.");
    }
  }

  if (connected && address) {
    return (
      <div
        className={`wallet-connected ${compact ? "wallet-connected--compact" : ""}`}
        aria-label={`Connected to ${wallet?.adapter.name ?? "wallet"} ${shortenAddress(address, 5)}`}
      >
        <span className="wallet-dot" />
        <div><strong>{compact ? "Connected" : wallet?.adapter.name ?? "Wallet"}</strong><span>{shortenAddress(address, compact ? 3 : 5)}</span></div>
        {!compact && <button className="icon-button" type="button" onClick={copyAddress} aria-label="Copy wallet address">{copied ? <IconCheck size={14} /> : <IconCopy size={14} />}</button>}
        <Button variant="ghost" size="sm" onClick={disconnectWallet} icon={<IconLogout size={14} />}>{compact ? <span className="sr-only">Disconnect</span> : "Disconnect"}</Button>
        {message && <span className={`wallet-message ${compact ? "sr-only" : ""}`} role="status">{message}</span>}
      </div>
    );
  }

  return (
    <div ref={triggerRef} className={`wallet-picker ${compact ? "wallet-picker--compact" : ""}`}>
      <Button
        variant={compact ? "secondary" : "metallic"}
        size={compact ? "sm" : "md"}
        loading={connecting && !compact}
        disabled={connecting}
        onClick={() => {
          setCurrentUrl(window.location.href);
          setOpen(true);
          setMessage("");
        }}
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="dialog"
        aria-label={connecting ? "Connecting wallet" : "Connect wallet"}
        aria-busy={connecting || undefined}
        icon={connecting && compact ? <span className="spinner" aria-hidden="true" /> : <IconWallet size={compact ? 15 : 18} />}
      >
        <span className="wallet-connect-label">{connecting ? "Connecting" : "Connect wallet"}</span>
      </Button>
      {open && (
        <WalletModal
          id={menuId}
          currentUrl={currentUrl}
          phantomIcon={wallets.find((item) => item.adapter.name === "Phantom")?.adapter.icon ?? ""}
          solflareIcon={wallets.find((item) => item.adapter.name === "Solflare")?.adapter.icon ?? ""}
          message={message}
          onChoose={choose}
          onClose={closeModal}
        />
      )}
      {!compact && <p className="microcopy">This preview never asks for a seed phrase or moves funds.</p>}
      {!compact && !open && message && <p className="wallet-message" role="status">{message}</p>}
    </div>
  );
}
