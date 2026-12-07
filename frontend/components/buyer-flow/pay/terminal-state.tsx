import Link from "next/link";
import Card from "@/components/buyer-flow/ui/card";

export default function TerminalState({ title, body, href }: { title: string; body: string; href?: string }) {
  return (
    <main className="center-shell">
      <Card className="terminal-card">
        <span className="status-orb" />
        <p className="eyebrow">Invoice update</p>
        <h1>{title}</h1>
        <p>{body}</p>
        <div className="button-row">
          {href && <Link className="button button--metallic button--md" href={href}>View preview receipt</Link>}
          <Link className="button button--secondary button--md" href="/">Go home</Link>
        </div>
      </Card>
    </main>
  );
}
