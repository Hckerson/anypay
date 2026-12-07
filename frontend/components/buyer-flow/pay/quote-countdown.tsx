"use client";

import { countdownLabel } from "@/lib/buyer-flow/pay/quote-clock";
import useQuoteClock from "@/lib/buyer-flow/hooks/use-quote-clock";

export default function QuoteCountdown({ expiresAt }: { expiresAt: string }) {
  const { seconds, expired, announcement } = useQuoteClock(expiresAt);
  const tone = expired ? "expired" : seconds <= 10 ? "urgent" : seconds <= 30 ? "warning" : "calm";
  return (
    <div className={`countdown countdown--${tone}`}>
      <span className="countdown__ring" style={{ "--progress": `${(seconds / 60) * 360}deg` } as React.CSSProperties}><span /></span>
      <div><span>{expired ? "Quote expired" : "Price locked for"}</span><strong>{countdownLabel(seconds)}</strong></div>
      <span className="sr-only" aria-live="polite">{announcement}</span>
    </div>
  );
}
