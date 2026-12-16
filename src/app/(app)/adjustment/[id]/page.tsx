import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { Timeline } from "@/components/ui/Timeline";
import { buscarMinhaSolicitacao, codigoDaSolicitacao, descreverTamanho, diaEMesDaUnidade, estaEmAberto } from "@/lib/ajustes";
import type { SolicitacaoAjuste, SolicitacaoDetalhada, TipoBatida } from "@/lib/api";
import { horaDaUnidade } from "@/lib/rh";
import { ROUTES } from "@/lib/routes";

const TIPO_BATIDA: Record<TipoBatida, string> = { ENTRADA: "Entrada", SAIDA: "Saída" };

export default function AdjustmentSentPage({ params, searchParams }: PageProps<"/adjustment/[id]">) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <Suspense fallback={<SolicitacaoCarregando />}>
        <Solicitacao params={params} searchParams={searchParams} />
      </Suspense>

      <div className="mt-8 flex flex-col gap-4">
        <Link href={ROUTES.home} className={buttonStyles({ variant: "secondary" })}>
          Voltar ao início
        </Link>
        <Link href={ROUTES.adjustment} className={buttonStyles()}>
          Ver minhas solicitações
        </Link>
      </div>
    </main>
  );
}

async function Solicitacao({ params, searchParams }: Pick<PageProps<"/adjustment/[id]">, "params" | "searchParams">) {
  const [{ id }, { evidencia }] = await Promise.all([params, searchParams]);
  if (!/^\d+$/.test(id)) notFound();

  const ajuste = await buscarMinhaSolicitacao(Number(id));
  if (!ajuste) notFound();

  const pedido = `${TIPO_BATIDA[ajuste.tipo_evento]} ${diaEMesDaUnidade(ajuste.horario_solicitado_utc)} · pede ${horaDaUnidade(ajuste.horario_solicitado_utc)}`;

  return (
    <>
      <PageHeader
        title="Solicitação enviada"
        description={`Protocolo ${codigoDaSolicitacao(ajuste.id)} · guarde este número`}
        backHref={ROUTES.adjustment}
      />

      <section role="status" className="mt-6 rounded-3xl bg-green/15 px-6 py-5">
        <h2 className="text-xl font-bold text-green-dark">Solicitação recebida</h2>
        <p className="mt-2 text-gray-900">{pedido}</p>
        <p className="mt-2 text-gray-500">{descreverBatidaOriginal(ajuste)}</p>
        <p className="mt-2 text-gray-500">Motivo enviado ao RH.</p>
        {ajuste.evidencia && (
          <a href={`${ROUTES.evidence}/${ajuste.id}`} className="mt-3 inline-block font-bold text-green-dark">
            Evidência: {ajuste.evidencia.nome} ({descreverTamanho(ajuste.evidencia.tamanho)})
          </a>
        )}
      </section>

      {evidencia === "falhou" && !ajuste.evidencia && (
        <StatusMessage
          className="mt-4"
          variant="warning"
          title="Evidência não anexada"
          description="A solicitação foi enviada, mas o arquivo não. Fale com o RH se precisar comprovar o horário."
        />
      )}

      <section className="mt-8">
        <h2 className="mb-4 text-sm font-semibold uppercase text-gray-500">Acompanhamento</h2>
        <Timeline steps={montarEtapas(ajuste)} />
      </section>

      <p className="mt-8 rounded-2xl bg-white px-6 py-4 text-gray-800 shadow-sm">
        Sua jornada não muda até a decisão do RH. A batida original não é alterada.
      </p>
    </>
  );
}

function descreverBatidaOriginal({ registro }: SolicitacaoDetalhada) {
  if (!registro) return "Sem batida original (esquecimento).";
  const [data, hora] = registro.horario_local.split(" ");
  return `Batida original: ${TIPO_BATIDA[registro.tipo]} ${data.slice(0, 5)} às ${hora.slice(0, 5)} · ${registro.protocolo}`;
}

function montarEtapas({ status, criado_em, analisado_em, motivo_decisao }: SolicitacaoAjuste) {
  const pendente = estaEmAberto(status);
  const decisao = status === "APROVADA" ? "Aprovada" : "Rejeitada";
  const quando = analisado_em ? ` · ${diaEMesDaUnidade(analisado_em)} · ${horaDaUnidade(analisado_em)}` : "";

  return [
    { title: "Enviada", description: `${diaEMesDaUnidade(criado_em)} · ${horaDaUnidade(criado_em)}`, state: "done" as const },
    {
      title: "Em análise pelo RH",
      description: status === "PENDENTE" ? "aguardando o RH" : status === "EM_ANALISE" ? "em andamento" : "concluída",
      state: pendente ? ("current" as const) : ("done" as const),
    },
    pendente
      ? { title: "Decisão", description: "aprovada ou rejeitada", state: "pending" as const }
      : {
          title: "Decisão",
          description: `${decisao}${quando}${motivo_decisao ? ` · ${motivo_decisao}` : ""}`,
          state: "done" as const,
        },
  ];
}

function SolicitacaoCarregando() {
  return (
    <div aria-busy="true">
      <div className="h-9 w-64 animate-pulse rounded-lg bg-green/10" />
      <div className="mt-3 h-5 w-56 animate-pulse rounded bg-green/10" />
      <div className="mt-6 h-32 animate-pulse rounded-3xl bg-white/60" />
    </div>
  );
}
