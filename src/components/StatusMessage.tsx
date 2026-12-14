import type { ReactNode } from "react";

const VARIANT_STYLES = {
  success: { caixa: "bg-green/10", titulo: "text-green-dark" },
  warning: { caixa: "bg-yellow-light", titulo: "text-yellow-800" },
  error: { caixa: "bg-red-light", titulo: "text-red" },
};

type StatusMessageProps = {
  title: string;
  description?: ReactNode;
  variant?: keyof typeof VARIANT_STYLES;
  className?: string;
};

/** Caixa de status com título e detalhe (ex.: "Localização validada"). Anunciada a leitores de tela ao mudar. */
export function StatusMessage({ title, description, variant = "success", className = "" }: StatusMessageProps) {
  const estilo = VARIANT_STYLES[variant];

  return (
    <div role="status" className={`rounded-2xl px-6 py-4 ${estilo.caixa} ${className}`}>
      <p className={`text-lg font-bold ${estilo.titulo}`}>{title}</p>
      {description && <p className="mt-1 text-gray-800">{description}</p>}
    </div>
  );
}
