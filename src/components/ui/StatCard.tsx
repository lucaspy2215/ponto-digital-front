import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: ReactNode;
  description?: ReactNode;
  className?: string;
};

/** Card branco de indicador: rótulo, valor em destaque e detalhe (ex.: "Contas ativas · 146"). */
export function StatCard({ label, value, description, className = "" }: StatCardProps) {
  return (
    <div className={`flex flex-col rounded-2xl bg-white p-5 shadow-sm ${className}`}>
      <span className="text-sm font-semibold uppercase text-gray-500">{label}</span>
      <span className="mt-1 text-3xl font-bold text-gray-900">{value}</span>
      {description && <span className="mt-2 text-sm text-gray-500">{description}</span>}
    </div>
  );
}
