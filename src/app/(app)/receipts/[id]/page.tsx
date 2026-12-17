import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buttonStyles } from "@/components/ui/Button";
import { DetailsCard } from "@/components/ui/DetailsCard";
import { PageHeader } from "@/components/ui/PageHeader";
import type { RegistroHistorico, TipoBatida } from "@/lib/api";
import { buscarRegistro } from "@/lib/historico";
import { ROUTES } from "@/lib/routes";
import { buscarUsuarioLogado } from "@/lib/usuario";

const TIPO_BATIDA: Record<TipoBatida, string> = { ENTRADA: "Entrada", SAIDA: "Saída" };

export default function ReceiptPage({ params }: PageProps<"/receipts/[id]">) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader title="Comprovante" backHref={ROUTES.history} />

      <Suspense fallback={<ComprovanteCarregando />}>
        <Comprovante params={params} />
      </Suspense>
    </main>
  );
}

async function Comprovante({ params }: Pick<PageProps<"/receipts/[id]">, "params">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const [registro, { usuario }] = await Promise.all([buscarRegistro(Number(id)), buscarUsuarioLogado()]);
  if (!registro) notFound();

  const pdf = `/comprovantes/${registro.id}`;

  return (
    <>
      <DetailsCard
        className="mt-6"
        layout="stacked"
        header={
          <>
            <p className="font-bold uppercase text-green-dark">Projeto Uninassau</p>
            <p className="mt-1 text-lg font-semibold text-gray-900">Comprovante de registro de ponto</p>
          </>
        }
        items={[
          { label: "Colaborador", value: usuario.nome },
          { label: "Matrícula", value: usuario.matricula },
          { label: "Unidade", value: usuario.unidade_nome },
          { label: "Tipo", value: TIPO_BATIDA[registro.tipo] },
          { label: "Data e hora", value: registro.horario_local.replace(" ", " às ") },
          { label: "Fuso", value: descreverFuso(registro) },
          { label: "Precisão do GPS", value: registro.precisao_metros === null ? "Não informada" : `${registro.precisao_metros} m` },
          { label: "Protocolo", value: registro.protocolo },
          { label: "Situação", value: "Confirmado" },
          { label: "PDF", value: descreverEmissao(registro) },
        ]}
      />

      {/* Mesmo nome de arquivo que a API usa ao gerar o PDF. */}
      <p className="mt-4 break-all text-sm text-gray-500">comprovante-{registro.protocolo}.pdf</p>

      {/* <a> nativo: o destino é um arquivo, que não passa pela navegação do Next. */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        <a href={`${pdf}?abrir`} target="_blank" rel="noopener" className={buttonStyles()}>
          Abrir PDF
        </a>
        <a href={pdf} download className={buttonStyles({ variant: "secondary" })}>
          Baixar
        </a>
      </div>

      <p className="mt-6 text-gray-500">
        Se o PDF estiver em processamento, o protocolo continua válido e o arquivo fica disponível quando pronto. Baixar
        de novo não altera data, hora ou protocolo.
      </p>
    </>
  );
}

/** "America/Recife (UTC−03:00)", com a diferença do fuso no instante da batida. */
function descreverFuso({ fuso_horario, instante_utc }: RegistroHistorico) {
  const deslocamento = new Intl.DateTimeFormat("en-US", { timeZone: fuso_horario, timeZoneName: "longOffset" })
    .formatToParts(new Date(instante_utc))
    .find((parte) => parte.type === "timeZoneName")?.value;
  const utc = deslocamento === "GMT" ? "UTC+00:00" : deslocamento?.replace("GMT", "UTC").replace("-", "−");
  return utc ? `${fuso_horario} (${utc})` : fuso_horario;
}

/** "Emitido em 16/12/2026 às 08:01" ou a situação do PDF, quando ainda não foi gerado. */
function descreverEmissao({ comprovante_emitido_em, comprovante_status, fuso_horario }: RegistroHistorico) {
  if (comprovante_emitido_em) {
    const quando = new Date(comprovante_emitido_em).toLocaleString("pt-BR", {
      timeZone: fuso_horario,
      dateStyle: "short",
      timeStyle: "short",
    });
    return `Emitido em ${quando.replace(", ", " às ")}`;
  }
  return comprovante_status === "FALHA" ? "Falhou; será gerado de novo ao baixar" : "Em processamento";
}

function ComprovanteCarregando() {
  return (
    <div aria-busy="true">
      <div className="mt-6 h-[30rem] animate-pulse rounded-2xl bg-white/60" />
      <div className="mt-8 grid grid-cols-2 gap-4">
        <div className="h-14 animate-pulse rounded-xl bg-green/10" />
        <div className="h-14 animate-pulse rounded-xl bg-green/10" />
      </div>
    </div>
  );
}
