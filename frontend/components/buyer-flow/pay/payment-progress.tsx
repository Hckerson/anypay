import { IconCheck, IconLoader2 } from "@tabler/icons-react";
import { PAYMENT_STEPS } from "@/lib/buyer-flow/pay/constants";
import type { PaymentStatus } from "@/lib/buyer-flow/types/contracts";

const indexByStatus: Record<PaymentStatus, number> = { idle: -1, signing: 0, submitted: 1, confirming: 2, success: 3, partial: 3, unmatched: 3, failed: 2 };

export default function PaymentProgress({ status, elapsed }: { status: PaymentStatus; elapsed?: number }) {
  const current = indexByStatus[status];
  return (
    <div className="payment-progress" role="status">
      {PAYMENT_STEPS.map((step, index) => (
        <div key={step} className={index < current ? "is-done" : index === current ? "is-active" : ""}>
          <span>{index < current ? <IconCheck size={13} /> : index === current && status !== "success" ? <IconLoader2 size={13} /> : index + 1}</span>
          <small>{step}{step === "Checking" && elapsed !== undefined ? ` · ${elapsed}s` : ""}</small>
        </div>
      ))}
    </div>
  );
}
