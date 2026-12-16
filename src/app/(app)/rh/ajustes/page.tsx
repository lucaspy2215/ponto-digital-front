import Link from "next/link";
import { Suspense } from "react";
import { AdjustmentDecision } from "@/components/AdjustmentDecision";
import { AdjustmentTabs, type AbaAjustes } from "@/components/AdjustmentTabs";
import { DetailsCard } from "@/components/ui/DetailsCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { RecordCard } from "@/components/ui/RecordCard";
import { codigoDaSolicitacao, diaEMesDaUnidade, estaEmAberto } from "@/lib/ajustes";
import type { AjusteRH, StatusAjuste, TipoBatida } from "@/lib/api";
import { buscarAjustesRH, horaDaUnidade } from "@/lib/rh";
import { ROUTES } from "@/lib/routes";
import { buscarUsuarioLogado } from "@/lib/usuario";

const TIPO_BATIDA: Record<TipoBatida, string> = { ENTRADA: "Entrada", SAIDA: "Saída" };
const SITUACAO: Record<StatusAjuste, { texto: string; variant: "warning" | "success" | "error" }> = {
  PENDENTE: { texto: "Aguardando", variant: "warning" },
  EM_ANALISE: { texto: "Em análise", variant: "warning" },
  APROVADA: { texto: "Aprovada", variant: "success" },
  REJEITADA: { texto: "Rejeitada", variant: "error" },
};

export default function RhAdjustmentsPage({ searchParams }: PageProps<"/rh/ajustes">) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader
        title="Análise de ajustes"
        description={
          <Suspense fallback="Acesso restrito ao RH">
            <Escopo />
          </Suspense>
        }
        backHref={ROUTES.rhHome}
      />

      <Suspense fallback={<ListaCarregando />}>
        <Analise searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Escopo() {
  const { usuario } = await buscarUsuarioLogado();
  return <>Escopo: {usuario.unidade_nome} · acesso restrito ao RH</>;
}

async function Analise({ searchParams }: Pick<PageProps<"/rh/ajustes">, "searchParams">) {
  const parametros = await searchParams;
  const aba: AbaAjustes = parametros.aba === "decididos" ? "decididos" : "pendentes";

  const todos = await buscarAjustesRH();
  const pendentes = todos.filter((ajuste) => estaEmAberto(ajuste.status));
  const lista = aba === "pendentes" ? pendentes : todos.filter((ajuste) => !estaEmAberto(ajuste.status));
  // Sem ?id= válido na aba, abre a primeira solicitação da lista.
  const selecionado = lista.find((ajuste) => String(ajuste.id) === parametros.id) ?? lista[0];

  return (
    <>
      <AdjustmentTabs className="mt-6" aba={aba} pendentes={pendentes.length} />

      {lista.length === 0 ? (
        <p className="mt-6 text-gray-500">
          {aba === "pendentes" ? "Nenhuma solicitação aguardando decisão." : "Nenhuma solicitação decidida ainda."}
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {lista.map((ajuste) => {
            const ativo = ajuste.id === selecionado?.id;
            return (
              <li key={ajuste.id}>
                <Link
                  href={`${ROUTES.rhAdjustments}?aba=${aba}&id=${ajuste.id}`}
                  replace
                  scroll={false}
                  aria-current={ativo ? "true" : undefined}
                  className="block rounded-2xl"
                >
                  <RecordCard
                    title={`${codigoDaSolicitacao(ajuste.id)} · ${ajuste.colaborador.nome}`}
                    description={descreverPedido(ajuste)}
                    badge={SITUACAO[ajuste.status].texto}
                    badgeVariant={SITUACAO[ajuste.status].variant}
                    className={ativo ? "ring-2 ring-green" : ""}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {selecionado && <Detalhe key={selecionado.id} ajuste={selecionado} />}

      <p className="mt-6 text-sm text-gray-500">
        A decisão registra responsável e instante. A batida original permanece como foi registrada.
      </p>
      {selecionado && (
        <Link
          href={`${ROUTES.rhRecords}?busca=${selecionado.colaborador.matricula}`}
          className="mt-2 block text-center font-bold text-green-dark"
        >
          Ver registros do colaborador <span aria-hidden="true">›</span>
        </Link>
      )}
    </>
  );
}

function Detalhe({ ajuste }: { ajuste: AjusteRH }) {
  const itens = [
    { label: "Batida original", value: descreverBatidaOriginal(ajuste) },
    {
      label: "Horário pedido",
      value: `${diaEMesDaUnidade(ajuste.horario_solicitado_utc)} ${horaDaUnidade(ajuste.horario_solicitado_utc)} · tipo ${TIPO_BATIDA[ajuste.tipo_evento]}`,
    },
    { label: "Motivo", value: ajuste.justificativa },
  ];

  if (!estaEmAberto(ajuste.status)) {
    const quando = ajuste.analisado_em ? ` em ${diaEMesDaUnidade(ajuste.analisado_em)}` : "";
    itens.push({ label: "Decisão", value: `${SITUACAO[ajuste.status].texto}${quando}` });
    if (ajuste.motivo_decisao) itens.push({ label: "Motivo da decisão", value: ajuste.motivo_decisao });
  }

  return (
    <section className="mt-6" aria-label={`Detalhe da solicitação ${codigoDaSolicitacao(ajuste.id)}`}>
      <DetailsCard
        layout="stacked"
        header={<h2 className="text-xl font-bold text-gray-900">Detalhe · {codigoDaSolicitacao(ajuste.id)}</h2>}
        items={itens}
      />
      {estaEmAberto(ajuste.status) && <AdjustmentDecision className="mt-4" id={ajuste.id} />}
    </section>
  );
}

/** "Saída 27/11 · pede 17:45 · original 17:40" */
function descreverPedido({ tipo_evento, horario_solicitado_utc, registro }: AjusteRH) {
  const pedido = `${TIPO_BATIDA[tipo_evento]} ${diaEMesDaUnidade(horario_solicitado_utc)} · pede ${horaDaUnidade(horario_solicitado_utc)}`;
  // horario_local vem como "dd/MM/yyyy HH:mm:ss"
  const original = registro ? `original ${registro.horario_local.split(" ")[1].slice(0, 5)}` : "sem registro";
  return `${pedido} · ${original}`;
}

function descreverBatidaOriginal({ registro }: AjusteRH) {
  if (!registro) return "Sem batida registrada (esquecimento)";
  const [data, hora] = registro.horario_local.split(" ");
  return `${TIPO_BATIDA[registro.tipo]} · ${data.slice(0, 5)} às ${hora} · protocolo ${registro.protocolo}`;
}

function ListaCarregando() {
  return (
    <div className="mt-6 flex flex-col gap-3" aria-busy="true">
      {[1, 2].map((n) => (
        <div key={n} className="h-20 animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}
