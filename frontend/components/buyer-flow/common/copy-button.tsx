"use client";

import { IconCheck, IconCopy } from "@tabler/icons-react";
import { useState } from "react";
import Button from "@/components/buyer-flow/ui/button";
import { copyToClipboard } from "@/lib/utils/copy-to-clipboard";

export default function CopyButton({ value, label = "Copy", compact = false }: { value: string; label?: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  async function copy() {
    try {
      if (!await copyToClipboard(value)) {
        setCopied(false);
        setFailed(true);
        return;
      }
      setFailed(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setFailed(true);
    }
  }
  return (
    <Button type="button" variant="ghost" size={compact ? "sm" : "md"} onClick={copy} icon={copied ? <IconCheck size={15} /> : <IconCopy size={15} />} aria-live="polite" aria-label={failed ? "Could not copy. Select the text and copy it manually." : undefined}>
      {copied ? "Copied" : failed ? "Failed" : label}
    </Button>
  );
}
