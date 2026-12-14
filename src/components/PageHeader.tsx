import Link from "next/link";
import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** Destino do botão voltar. Sem ele, o botão não aparece. */
  backHref?: string;
  className?: string;
};

export function PageHeader({ title, description, backHref, className = "" }: PageHeaderProps) {
  return (
    <header className={className}>
      <div className="flex items-center gap-4">
        {backHref && (
          <Link
            href={backHref}
            aria-label="Voltar"
            className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl font-bold text-gray-900 shadow-sm transition-colors active:bg-gray-50"
          >
            <span aria-hidden="true">‹</span>
          </Link>
        )}
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      </div>

      {description && <p className="mt-2 text-gray-500">{description}</p>}
    </header>
  );
}
