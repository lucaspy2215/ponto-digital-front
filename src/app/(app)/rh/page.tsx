import { Suspense } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { HighlightCard } from "@/components/ui/HighlightCard";
import { RecordCard } from "@/components/ui/RecordCard";
import { ShortcutCard } from "@/components/ui/ShortcutCard";
import { estaEmAberto } from "@/lib/ajustes";
import type { AjusteRH, TipoBatida } from "@/lib/api";
import { buscarAjustesRH, diaDaSemanaEMesDaUnidade } from "@/lib/rh";
import { ROUTES } from "@/lib/routes";
import { buscarUsuarioLogado } from "@/lib/usuario";

const TIPO_BATIDA: Record<TipoBatida, string> = { ENTRADA: "entrada", SAIDA: "saída" };
const QUANTIDADE_RECENTES = 3;

export default function RhHomePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <Suspense fallback={<SaudacaoCarregando />}>
        <Saudacao />
      </Suspense>

      <Suspense fallback={<div className="mt-6 h-40 animate-pulse rounded-3xl bg-green-dark/20" />}>
        <AjustesPendentes />
      </Suspense>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase text-gray-500">Recursos</h2>
        <div className="grid grid-cols-2 gap-4">
          <ShortcutCard href={ROUTES.rhAdjustments} title="Análise de ajustes" description="Aprovar ou rejeitar" />
          <ShortcutCard href={ROUTES.rhRecords} title="Consultar registros" description="Pessoas do seu escopo" />
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase text-gray-500">Ocorrências recentes</h2>
        <Suspense fallback={<RecentesCarregando />}>
          <OcorrenciasRecentes />
        </Suspense>
        <p className="mt-4 text-sm text-gray-500">
          Ocorrências são tratadas pelo RH. Horários ausentes não são preenchidos automaticamente.
        </p>
      </section>
    </main>
  );
}

async function Saudacao() {
  const { usuario } = await buscarUsuarioLogado();

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold text-gray-900">Olá, {usuario.nome}</h1>
        <p className="mt-1 text-gray-500">RH · Escopo: {usuario.unidade_nome}</p>
      </div>
      <Avatar nome={usuario.nome} />
    </header>
  );
}

async function AjustesPendentes() {
  const pendentes = (await buscarAjustesRH()).filter((ajuste) => estaEmAberto(ajuste.status));

  return (
    <HighlightCard
      className="mt-6"
      label="Ajustes aguardando decisão"
      value={pendentes.length}
      description={pendentes.length === 0 ? "Nenhuma solicitação para analisar." : undefined}
      actionLabel="Analisar agora"
      href={pendentes.length > 0 ? ROUTES.rhAdjustments : undefined}
    />
  );
}

// A API ainda não tem ocorrências próprias: mostra as solicitações de ajuste pendentes mais recentes.
async function OcorrenciasRecentes() {
  const recentes = (await buscarAjustesRH())
    .filter((ajuste) => estaEmAberto(ajuste.status))
    .slice(0, QUANTIDADE_RECENTES);

  if (recentes.length === 0) return <p className="text-gray-500">Nenhuma ocorrência em aberto.</p>;

  return (
    <ul className="flex flex-col gap-3">
      {recentes.map((ajuste) => (
        <li key={ajuste.id}>
          <RecordCard
            title={`Ajuste de ${TIPO_BATIDA[ajuste.tipo_evento]} · ${ajuste.colaborador.nome}`}
            description={descreverOcorrencia(ajuste)}
            badge={ajuste.status === "EM_ANALISE" ? "Em análise" : "Pendente"}
            badgeVariant="warning"
          />
        </li>
      ))}
    </ul>
  );
}

function descreverOcorrencia({ horario_solicitado_utc, registro }: AjusteRH) {
  const dia = diaDaSemanaEMesDaUnidade(horario_solicitado_utc);
  return registro ? `${dia} · protocolo ${registro.protocolo}` : `${dia} · sem registro`;
}

function SaudacaoCarregando() {
  return (
    <div className="flex items-center justify-between gap-4" aria-busy="true">
      <div className="flex flex-col gap-2">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-green/10" />
        <div className="h-4 w-64 animate-pulse rounded bg-green/10" />
      </div>
      <div className="size-14 animate-pulse rounded-full bg-green/10" />
    </div>
  );
}

function RecentesCarregando() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      {[1, 2].map((n) => (
        <div key={n} className="h-20 animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}
