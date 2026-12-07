import { IconAlertTriangle } from "@tabler/icons-react";

export default function OutageNotice({ title = "Pricing is taking longer than usual", children }: { title?: string; children?: React.ReactNode }) {
  return (
    <div className="notice notice--warning" role="status">
      <IconAlertTriangle size={18} aria-hidden="true" />
      <div><strong>{title}</strong><p>{children ?? "Your balance is safe. Refresh in a moment—never sign an amount you cannot verify."}</p></div>
    </div>
  );
}
