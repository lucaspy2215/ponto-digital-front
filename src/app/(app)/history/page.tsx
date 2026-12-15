import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { HistoryFilters } from "@/components/HistoryFilters";
import { PageHeader } from "@/components/ui/PageHeader";
import { RecordCard } from "@/components/ui/RecordCard";
import { StatusMessage } from "@/components/ui/StatusMessage";
import type { StatusComprovante, TipoBatida } from "@/lib/api";
import {
  buscarHistorico,
  descreverDia,
  lerMes,
  lerTipo,
  montarItensDoHistorico,
  nomeDoMes,
  ultimosMeses,
  type ItemHistorico,
} from "@/lib/historico";
import { ROUTES } from "@/lib/routes";
import { buscarUsuarioLogado } from "@/lib/usuario";

const TIPO_BATIDA: Record<TipoBatida, string> = { ENTRADA: "Entrada", SAIDA: "Saída" };

const SITUACAO_PDF: Record<StatusComprovante, { texto: string; variant: "success" | "warning" | "error" }> = {
  GERADO: { texto: "PDF pronto", variant: "success" },
  PENDENTE: { texto: "PDF pendente", variant: "warning" },
  FALHA: { texto: "PDF com falha", variant: "error" },
};



export default function HistoryPage({ searchParams }: PageProps<"/history">) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader title="Histórico" description="Registros confirmados pelo servidor" />

      <Suspense fallback={<HistoricoCarregando />}>
        <Historico searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Historico({ searchParams }: Pick<PageProps<"/history">, "searchParams">) {
  const parametros = await searchParams;
  // O mês padrão depende da data de hoje: só pode ser lido na requisição, não no prerender.
  await io();
  const mes = lerMes(parametros.mes);
  const tipo = lerTipo(parametros.tipo);
  const meses = ultimosMeses().map((valor) => ({ value: valor, label: nomeDoMes(valor) }));
  const { ultima_batida } = await buscarUsuarioLogado();

  return (
    <>
      <HistoryFilters className="mt-6" meses={meses} mes={mes} tipo={tipo ?? ""} />

      <Suspense key={mes} fallback={<ListaCarregando />}>
        <ListaDoMes mes={mes} tipo={tipo} />
      </Suspense>

      <div className="mt-8 flex flex-col gap-4">
        <Link href={ROUTES.adjustment} className={buttonStyles()}>
          Solicitar ajuste
        </Link>
        {/* Atalho para o comprovante da última batida; sem batidas, não há comprovante. */}
        {ultima_batida ? (
          <Link href={`${ROUTES.receipts}/${ultima_batida.id}`} className={buttonStyles({ variant: "secondary" })}>
            Comprovante
          </Link>
        ) : (
          <Button variant="secondary" disabled>
            Comprovante
          </Button>
        )}
      </div>
    </>
  );
}

async function ListaDoMes({ mes, tipo }: { mes: string; tipo?: TipoBatida }) {
  const registros = await buscarHistorico(mes);
  const itens = montarItensDoHistorico(registros).filter((item) => !tipo || item.tipo === tipo);
  const nomeMes = nomeDoMes(mes).split(" ")[0].toLowerCase();

  if (itens.length === 0) {
    return <p className="mt-8 text-center text-gray-500">Nenhuma batida em {nomeMes}.</p>;
  }

  const ocorrencias = itens.filter((item) => !item.registro).length;
  const pdfsPendentes = itens.filter((item) => item.registro && item.registro.comprovante_status !== "GERADO").length;

  return (
    <>
      <ul className="mt-6 flex flex-col gap-4">
        {itens.map((item) => (
          <li key={item.chave}>
            <ItemDoHistorico item={item} />
          </li>
        ))}
      </ul>

      {ocorrencias > 0 && (
        <p className="mt-6 text-gray-500">
          Jornada incompleta vira ocorrência para o RH. Horários ausentes não são preenchidos automaticamente.
        </p>
      )}

      <StatusMessage
        className="mt-8"
        title={`Resumo de ${nomeMes}`}
        description={[
          contar(itens.length, "batida listada", "batidas listadas"),
          contar(ocorrencias, "ocorrência aberta", "ocorrências abertas"),
          contar(pdfsPendentes, "PDF pendente", "PDFs pendentes"),
        ].join(" · ")}
      />
    </>
  );
}

function ItemDoHistorico({ item }: { item: ItemHistorico }) {
  const titulo = `${TIPO_BATIDA[item.tipo]} · ${item.hora ?? "—"}`;
  const dia = descreverDia(item.data);

  if (!item.registro) {
    return <RecordCard title={titulo} description={`${dia} · sem marcação`} badge="Ocorrência para RH" badgeVariant="warning" />;
  }

  const pdf = item.registro.comprovante_status ? SITUACAO_PDF[item.registro.comprovante_status] : null;
  return (
    <RecordCard
      title={titulo}
      description={dia}
      badge={pdf?.texto}
      badgeVariant={pdf?.variant}
      href={`${ROUTES.receipts}/${item.registro.id}`}
    />
  );
}

function contar(quantidade: number, singular: string, plural: string) {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`;
}

function HistoricoCarregando() {
  return (
    <div aria-busy="true">
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="h-12 animate-pulse rounded-full bg-green/10" />
        <div className="h-12 animate-pulse rounded-full bg-green/10" />
      </div>
      <ListaCarregando />
    </div>
  );
}

function ListaCarregando() {
  return (
    <div className="mt-6 flex flex-col gap-4" aria-busy="true">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-24 animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}
