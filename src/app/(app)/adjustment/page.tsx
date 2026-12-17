import { Suspense } from "react";
import { AdjustmentForm } from "@/components/AdjustmentForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { RecordCard } from "@/components/ui/RecordCard";
import type { SolicitacaoAjuste, StatusAjuste, TipoBatida } from "@/lib/api";
import { buscarMeusAjustes, codigoDaSolicitacao, diaEMesDaUnidade } from "@/lib/ajustes";
import { ROUTES } from "@/lib/routes";

const TIPO_BATIDA: Record<TipoBatida, string> = { ENTRADA: "Entrada", SAIDA: "Saída" };
const VARIANTE_STATUS: Record<StatusAjuste, "warning" | "success" | "error"> = {
  PENDENTE: "warning",
  EM_ANALISE: "warning",
  APROVADA: "success",
  REJEITADA: "error",
};
const QUANTIDADE_RECENTES = 5;

export default function AdjustmentPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader
        title="Solicitar ajuste"
        description="Não altera a batida original. O RH analisa antes de qualquer retificação."
        backHref={ROUTES.history}
      />

      <AdjustmentForm className="mt-6" />

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase text-gray-500">Solicitações recentes</h2>
        <Suspense fallback={<RecentesCarregando />}>
          <SolicitacoesRecentes />
        </Suspense>
      </section>
    </main>
  );
}

async function SolicitacoesRecentes() {
  const ajustes = (await buscarMeusAjustes()).slice(0, QUANTIDADE_RECENTES);

  if (ajustes.length === 0) return <p className="mt-3 text-gray-500">Nenhuma solicitação enviada.</p>;

  return (
    <ul className="mt-3 flex flex-col gap-3">
      {ajustes.map((ajuste) => (
        <li key={ajuste.id}>
          <RecordCard
            title={`${codigoDaSolicitacao(ajuste.id)} · ${TIPO_BATIDA[ajuste.tipo_evento]} ${diaEMesDaUnidade(ajuste.horario_solicitado_utc)}`}
            badge={descreverStatus(ajuste)}
            badgeVariant={VARIANTE_STATUS[ajuste.status]}
            href={`${ROUTES.adjustment}/${ajuste.id}`}
          />
        </li>
      ))}
    </ul>
  );
}

function descreverStatus({ status, analisado_em }: SolicitacaoAjuste) {
  if (status === "PENDENTE") return "Aguardando RH";
  if (status === "EM_ANALISE") return "Em análise";
  if (status === "REJEITADA") return "Rejeitada";
  return analisado_em ? `Aprovada ${diaEMesDaUnidade(analisado_em)}` : "Aprovada";
}

function RecentesCarregando() {
  return (
    <div className="mt-3 flex flex-col gap-3" aria-busy="true">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-16 animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}
