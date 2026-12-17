import { io } from "next/cache";
import { Suspense } from "react";
import { RecordsFilters } from "@/components/RecordsFilters";
import { buttonStyles } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { RecordCard } from "@/components/ui/RecordCard";
import { lerMes, ultimosMeses } from "@/lib/historico";
import {
  buscarResumoRH,
  lerSituacao,
  montarFiltrosRH,
  type ResumoColaborador,
  type SituacaoColaborador,
} from "@/lib/rh";
import { ROUTES } from "@/lib/routes";

const SITUACAO: Record<SituacaoColaborador, { texto: string; variant: "success" | "warning" | "error" | "neutral" }> = {
  EM_DIA: { texto: "Em dia", variant: "success" },
  ATENCAO: { texto: "Atenção", variant: "warning" },
  REVISAR: { texto: "Revisar", variant: "error" },
  SEM_DADOS: { texto: "Sem dados", variant: "neutral" },
};

export default function RhRecordsPage({ searchParams }: PageProps<"/rh/registros">) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader
        title="Consultar registros"
        description="Somente colaboradores do seu escopo"
        backHref={ROUTES.rhHome}
      />

      <Suspense fallback={<ListaCarregando />}>
        <Consulta searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Consulta({ searchParams }: Pick<PageProps<"/rh/registros">, "searchParams">) {
  const parametros = await searchParams;
  // O mês padrão depende da data de hoje: só pode ser lido na requisição, não no prerender.
  await io();
  const mes = lerMes(parametros.mes);
  const busca = typeof parametros.busca === "string" ? parametros.busca.trim() : "";
  const situacao = lerSituacao(parametros.situacao);
  const periodos = ultimosMeses().map((valor) => ({ value: valor, label: `Período: ${descreverPeriodo(valor)}` }));

  const exportar = new URLSearchParams({ mes });
  if (busca) exportar.set("busca", busca);

  return (
    <>
      <RecordsFilters className="mt-6" periodos={periodos} mes={mes} situacao={situacao ?? ""} busca={busca} />

      <Suspense key={`${mes}-${busca}-${situacao}`} fallback={<ListaCarregando />}>
        <ListaDeColaboradores mes={mes} busca={busca} situacao={situacao} />
      </Suspense>

      {/* <a> nativo: o destino é um arquivo, que não passa pela navegação do Next. */}
      <a href={`${ROUTES.rhRecords}/exportar?${exportar}`} className={`${buttonStyles({ size: "lg" })} mt-8`}>
        Exportar relatório (CSV)
      </a>
      <p className="mt-3 text-sm text-gray-500">
        O arquivo traz as batidas do período e da busca selecionados (a situação não filtra a exportação).
      </p>
    </>
  );
}

async function ListaDeColaboradores({
  mes,
  busca,
  situacao,
}: {
  mes: string;
  busca: string;
  situacao?: SituacaoColaborador;
}) {
  const resumos = (await buscarResumoRH(montarFiltrosRH(mes, busca))).filter(
    (resumo) => !situacao || resumo.situacao === situacao,
  );

  if (resumos.length === 0) {
    return <p className="mt-6 text-gray-500">Nenhum colaborador para esses filtros.</p>;
  }

  return (
    <ul className="mt-6 flex flex-col gap-3">
      {resumos.map((resumo) => (
        <li key={resumo.matricula}>
          <RecordCard
            title={`${resumo.nome} · ${resumo.matricula}`}
            description={descreverResumo(resumo)}
            badge={SITUACAO[resumo.situacao].texto}
            badgeVariant={SITUACAO[resumo.situacao].variant}
          />
        </li>
      ))}
    </ul>
  );
}

function descreverResumo({ batidas, ocorrencias, ajustesAbertos }: ResumoColaborador) {
  if (batidas === 0) return "Nenhuma batida no período";
  const partes = [
    `${batidas} ${batidas === 1 ? "batida" : "batidas"}`,
    ocorrencias === 0 ? "sem ocorrências" : `${ocorrencias} ${ocorrencias === 1 ? "ocorrência" : "ocorrências"}`,
  ];
  if (ajustesAbertos > 0) partes.push(`${ajustesAbertos} ${ajustesAbertos === 1 ? "ajuste aberto" : "ajustes abertos"}`);
  return partes.join(" · ");
}

/** "2026-11" → "01/11 a 30/11" */
function descreverPeriodo(mes: string) {
  const [ano, numero] = mes.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(ano, numero, 0)).getUTCDate();
  const mm = String(numero).padStart(2, "0");
  return `01/${mm} a ${ultimoDia}/${mm}`;
}

function ListaCarregando() {
  return (
    <div className="mt-6 flex flex-col gap-3" aria-busy="true">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-20 animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}
