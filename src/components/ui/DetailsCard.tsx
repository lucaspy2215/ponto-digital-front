import type { ReactNode } from "react";

type Detalhe = { label: string; value: ReactNode };

const LAYOUT_STYLES = {
  /** Rótulo à esquerda e valor à direita, na mesma linha. */
  inline: {
    lista: "gap-6",
    item: "flex items-start justify-between gap-4",
    rotulo: "shrink-0 text-sm font-semibold uppercase text-gray-500",
    valor: "text-right text-lg font-semibold text-gray-900",
  },
  /** Rótulo em cima e valor embaixo (ex.: comprovante). */
  stacked: {
    lista: "gap-3",
    item: "flex flex-col",
    rotulo: "text-sm font-semibold uppercase text-gray-500",
    valor: "text-lg text-gray-900",
  },
};

type DetailsCardProps = {
  items: Detalhe[];
  layout?: keyof typeof LAYOUT_STYLES;
  /** Conteúdo acima da lista, separado por uma linha. */
  header?: ReactNode;
  className?: string;
};

/** Card branco com pares rótulo/valor (ex.: dados de um registro). */
export function DetailsCard({ items, layout = "inline", header, className = "" }: DetailsCardProps) {
  const estilo = LAYOUT_STYLES[layout];

  return (
    <div className={`rounded-2xl bg-white p-6 shadow-sm ${className}`}>
      {header && <div className="mb-4 border-b border-gray-200 pb-4">{header}</div>}

      <dl className={`flex flex-col ${estilo.lista}`}>
        {items.map((item) => (
          <div key={item.label} className={estilo.item}>
            <dt className={estilo.rotulo}>{item.label}</dt>
            <dd className={estilo.valor}>{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
