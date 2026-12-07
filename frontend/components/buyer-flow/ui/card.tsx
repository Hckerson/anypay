import type { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  eyebrow?: string;
  title?: string;
  action?: ReactNode;
}

export default function Card({ eyebrow, title, action, className = "", children, ...props }: CardProps) {
  return (
    <section className={`card ${className}`} {...props}>
      {(eyebrow || title || action) && (
        <div className="card__header">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && <h2>{title}</h2>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
