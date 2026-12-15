import type { ReactNode } from "react";

type Detalhe = { label: string; value: ReactNode };

type DetailsCardProps = {
  items: Detalhe[];
  className?: string;
};

/** Card branco com pares rótulo/valor em linhas (ex.: dados de um registro). */
export function DetailsCard({ items, className = "" }: DetailsCardProps) {
  return (
    <dl className={`flex flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm ${className}`}>
      {items.map((item) => (
        <div key={item.label} className="flex items-start justify-between gap-4">
          <dt className="shrink-0 text-sm font-semibold uppercase text-gray-500">{item.label}</dt>
          <dd className="text-right text-lg font-semibold text-gray-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
