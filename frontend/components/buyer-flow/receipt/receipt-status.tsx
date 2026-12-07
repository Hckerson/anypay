import { IconCheck, IconClock, IconChartPie3, IconUnlink } from "@tabler/icons-react";
import type { ReceiptStatus as Status } from "@/lib/buyer-flow/types/contracts";

const content: Record<Status, { label: string; eyebrow: string; icon: React.ReactNode; copy: string }> = {
  paid: { label: "Preview complete", eyebrow: "Simulated payment", icon: <IconCheck />, copy: "No transaction was sent." },
  confirming: { label: "Preview pending", eyebrow: "Simulated status", icon: <IconClock />, copy: "No transaction is confirming." },
  partial: { label: "Partly paid", eyebrow: "Simulated scenario", icon: <IconChartPie3 />, copy: "No funds moved." },
  unmatched: { label: "Didn’t match", eyebrow: "Simulated scenario", icon: <IconUnlink />, copy: "No funds moved." },
};

export default function ReceiptStatus({ status }: { status: Status }) {
  const item = content[status];
  return <div className={`receipt-status receipt-status--${status}`}><span className="receipt-status__icon">{item.icon}</span><p className="eyebrow">{item.eyebrow}</p><h1>{item.label}</h1><p>{item.copy}</p></div>;
}
