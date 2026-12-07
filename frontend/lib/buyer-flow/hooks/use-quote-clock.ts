"use client";

import { useEffect, useState } from "react";
import { secondsUntil } from "@/lib/buyer-flow/pay/quote-clock";

export default function useQuoteClock(expiresAt?: string) {
  const [seconds, setSeconds] = useState(() => expiresAt ? secondsUntil(expiresAt, Date.now()) : 0);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (!expiresAt) return;
    let timer: number;
    const update = () => {
      const remaining = secondsUntil(expiresAt, Date.now());
      setSeconds(remaining);
      setAnnouncement([30, 10, 0].includes(remaining)
        ? remaining === 0 ? "Quote expired" : `${remaining} seconds remaining`
        : "");
      timer = window.setTimeout(update, 1000);
    };
    timer = window.setTimeout(update, 0);
    return () => window.clearTimeout(timer);
  }, [expiresAt]);

  return { seconds, expired: seconds === 0, announcement };
}
