export function friendlyErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    QUOTE_EXPIRED: "This quote expired. Refresh it before signing.",
    INSUFFICIENT_BALANCE: "This wallet no longer has enough of the selected token.",
    WALLET_REJECTED: "You cancelled the signature request. Nothing was sent.",
    SERVICE_UNAVAILABLE: "Pricing is temporarily unavailable. Please try again shortly.",
  };
  return messages[code] ?? "We couldn’t complete that request. No payment was marked as complete.";
}
