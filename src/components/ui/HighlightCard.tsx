import Link from "next/link";
import type { ReactNode } from "react";

type HighlightCardProps = {
  label: string;
  /** Valor em destaque (ex.: quantidade de pendências). */
  value: ReactNode;
  description?: ReactNode;
  /** Link de ação no rodapé; sem href o link não aparece. */
  actionLabel?: string;
  href?: string;
  className?: string;
};

/** Card verde escuro com um número em destaque e uma ação. */
export function HighlightCard({ label, value, description, actionLabel, href, className = "" }: HighlightCardProps) {
  return (
    <section className={`rounded-3xl bg-green-dark px-6 py-6 text-white shadow-sm ${className}`}>
      <h2 className="text-sm font-semibold uppercase text-white/90">{label}</h2>
      <p className="mt-3 text-5xl font-bold">{value}</p>
      {description && <p className="mt-2 text-white/90">{description}</p>}
      {href && actionLabel && (
        <Link href={href} className="mt-3 inline-block text-lg font-bold">
          {actionLabel} <span aria-hidden="true">›</span>
        </Link>
      )}
    </section>
  );
}
