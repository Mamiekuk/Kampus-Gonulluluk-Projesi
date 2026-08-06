import type { ReactNode } from "react";

export function FormStep({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="form-step" aria-labelledby={`step-${eyebrow}`}>
      <div className="form-step-heading">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={`step-${eyebrow}`}>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="form-step-content">{children}</div>
    </section>
  );
}
