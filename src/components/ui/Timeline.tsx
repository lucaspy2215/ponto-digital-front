type Etapa = {
  title: string;
  description?: string;
  /** done: concluída (verde) · current: em andamento (âmbar) · pending: ainda não chegou (cinza). */
  state: "done" | "current" | "pending";
};

const PONTO_STYLES = {
  done: "bg-green",
  current: "bg-yellow-700",
  pending: "bg-gray-200",
};

const ROTULO_ESTADO = { done: "concluída", current: "em andamento", pending: "pendente" };

/** Linha do tempo vertical de etapas (ex.: acompanhamento de uma solicitação). */
export function Timeline({ steps, className = "" }: { steps: Etapa[]; className?: string }) {
  return (
    <ol className={`flex flex-col ${className}`}>
      {steps.map((etapa, i) => (
        <li key={etapa.title} className="relative flex gap-4 pb-8 last:pb-0">
          {/* Linha que liga ao próximo ponto. */}
          {i < steps.length - 1 && (
            <span aria-hidden="true" className="absolute top-6 bottom-0 left-2.5 w-0.5 bg-gray-200" />
          )}
          <span aria-hidden="true" className={`relative mt-1 size-5 shrink-0 rounded-full ${PONTO_STYLES[etapa.state]}`} />
          <div className="min-w-0">
            <p className={`text-lg font-bold ${etapa.state === "pending" ? "text-gray-500" : "text-gray-900"}`}>
              {etapa.title}
              <span className="sr-only"> ({ROTULO_ESTADO[etapa.state]})</span>
            </p>
            {etapa.description && <p className="mt-1 text-gray-500">{etapa.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
