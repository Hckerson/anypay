import Link from "next/link";
import BackButton from "@/components/buyer-flow/ui/back-button";

export default function NotFound() {
  return (
    <main className="error-shell">
      <div className="error-code">404</div>
      <p className="eyebrow">Off route</p>
      <h1>This page took a wrong turn</h1>
      <p>The link may be incomplete or the invoice may no longer be available.</p>
      <div className="button-row"><Link className="button button--metallic button--md" href="/">Go home</Link><BackButton /></div>
    </main>
  );
}
