"use client";

import { IconChevronDown } from "@tabler/icons-react";
import { useState } from "react";
import Badge from "@/components/buyer-flow/ui/badge";
import type { TokenOption } from "@/lib/buyer-flow/types/contracts";

const tones = { safe: "success", premium: "warning", risky: "danger" } as const;

export default function TokenOptionRow({ token, selected, onSelect }: { token: TokenOption; selected: boolean; onSelect: () => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={`token-option ${selected ? "is-selected" : ""}`}>
      <label className={!token.coverable ? "is-disabled" : ""}>
        <input type="radio" name="token" value={token.mint} checked={selected} onChange={onSelect} disabled={!token.coverable} />
        <span className={`token-logo token-logo--${token.symbol.toLowerCase()}`}>{token.symbol.slice(0, 1)}</span>
        <span className="token-main"><strong>{token.symbol}</strong><small>Demo balance · {token.displayBalance}</small></span>
        <span className="token-cost"><strong>{token.requiredDisplay} {token.symbol}</strong><small>Simulated amount</small>{token.coverable ? <Badge tone={tones[token.safety]}>{token.safetyLabel}</Badge> : <Badge tone="neutral">Can’t cover bill</Badge>}</span>
      </label>
      <button className="token-reasons-button" type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        Why this rating? <IconChevronDown size={14} className={expanded ? "rotate" : ""} />
      </button>
      {expanded && <ul className="token-reasons">{token.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>}
    </div>
  );
}
