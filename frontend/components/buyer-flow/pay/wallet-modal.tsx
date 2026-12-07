"use client";

import { IconExternalLink, IconX } from "@tabler/icons-react";
import { useEffect, useRef } from "react";
import WalletChoice from "@/components/buyer-flow/pay/wallet-choice";
import { phantomBrowseUrl, solflareBrowseUrl } from "@/lib/buyer-flow/solana/deep-links";

type Props = {
  id: string;
  currentUrl: string;
  phantomIcon: string;
  solflareIcon: string;
  message: string;
  onChoose: (name: "Phantom" | "Solflare") => void;
  onClose: () => void;
};

export default function WalletModal({
  id,
  currentUrl,
  phantomIcon,
  solflareIcon,
  message,
  onChoose,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const pageUrl = currentUrl ? new URL(currentUrl) : null;
  const needsHttps = pageUrl?.protocol === "http:" &&
    pageUrl.hostname !== "localhost" &&
    pageUrl.hostname !== "127.0.0.1" &&
    pageUrl.hostname !== "[::1]";

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.querySelector<HTMLElement>("button, a[href]")?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div className="wallet-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div ref={dialogRef} id={id} className="wallet-modal" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
        <div className="wallet-modal__header">
          <div><p className="eyebrow">Solana wallet</p><h2 id={`${id}-title`}>Choose a wallet</h2></div>
          <button className="wallet-modal__close" type="button" onClick={onClose} aria-label="Close wallet selection">
            <IconX size={18} />
          </button>
        </div>
        <p className="wallet-modal__copy">Select Phantom or Solflare to connect. Never share your recovery phrase.</p>
        {needsHttps && <p className="wallet-message" role="status">Mobile wallet apps may block connections from this HTTP address. Use HTTPS to test wallet connections on your phone.</p>}
        <div className="wallet-modal__choices">
          <WalletChoice name="Phantom" icon={phantomIcon} onChoose={() => onChoose("Phantom")} />
          <WalletChoice name="Solflare" icon={solflareIcon} onChoose={() => onChoose("Solflare")} />
        </div>
        {message && <p className="wallet-message" role="status">{message}</p>}
        <div className="wallet-fallbacks">
          <span>Install a wallet</span>
          <a href="https://phantom.app/download" target="_blank" rel="noreferrer">Phantom <IconExternalLink size={11} /></a>
          <a href="https://solflare.com/download" target="_blank" rel="noreferrer">Solflare <IconExternalLink size={11} /></a>
          <span className="wallet-mobile-label">Open this page in a wallet app</span>
          <a href={phantomBrowseUrl(currentUrl)}>Open in Phantom <IconExternalLink size={11} /></a>
          <a href={solflareBrowseUrl(currentUrl)}>Open in Solflare <IconExternalLink size={11} /></a>
          <p className="wallet-mobile-instructions">On your phone, opening the app only opens this page inside its browser. Then tap Connect wallet here and approve sharing your public address. This does not sign or send a payment, and it will not return you to your original browser.</p>
        </div>
      </div>
    </div>
  );
}
