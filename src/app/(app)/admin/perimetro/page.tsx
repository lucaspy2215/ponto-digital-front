import Link from "next/link";
import { Suspense } from "react";
import { CampusMap } from "@/components/CampusMap";
import { PerimeterProposalDecision } from "@/components/PerimeterProposalDecision";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { RecordCard } from "@/components/ui/RecordCard";
import { buscarPerimetroVigente, buscarPropostasPerimetro } from "@/lib/admin";
import type { VersaoPerimetro } from "@/lib/api";
import { AMOSTRA_MAXIMA_SEGUNDOS, PRECISAO_MAXIMA_METROS } from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";
import { exigirPerfil } from "@/lib/usuario";

/**
 * Cenários de validação de geolocalização e o comportamento esperado do servidor.
 * Lista fixa (não é resultado de teste): a API ainda não tem rota para simular pontos.
 */
const CENARIOS = [
  { codigo: "GEO01", nome: "Posição interna", esperado: "Aceita", variant: "success" },
  { codigo: "GEO02", nome: "Posição externa", esperado: "Rejeitada", variant: "success" },
  { codigo: "GEO03", nome: "Borda incerta", esperado: "Aceita e marcada", variant: "warning" },
  { codigo: "GEO06", nome: "Sem perímetro ativo", esperado: "Bloqueia", variant: "success" },
] as const;

export default function AdminPerimeterPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader
        title="Perímetro autorizado"
        description={
          <Suspense fallback="Carregando versão vigente...">
            <VersaoVigente />
          </Suspense>
        }
        backHref={ROUTES.adminHome}
      />

      <CampusMap className="mt-6" />

      <Suspense fallback={null}>
        <Propostas />
      </Suspense>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase text-gray-500">Testes de validação · resultado esperado</h2>
        <ul className="flex flex-col gap-3">
          {CENARIOS.map((cenario) => (
            <li key={cenario.codigo}>
              <RecordCard
                title={`${cenario.codigo} · ${cenario.nome}`}
                badge={cenario.esperado}
                badgeVariant={cenario.variant}
              />
            </li>
          ))}
        </ul>

        <Suspense fallback={<div className="mt-3 h-24 animate-pulse rounded-2xl bg-white/60" />}>
          <Parametros />
        </Suspense>
      </section>

      {/* Testar pontos ainda desabilitado (a simulação da API entra em outra etapa). A nova versão nasce como proposta. */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" disabled>
          Testar pontos
        </Button>
        <Link href={ROUTES.adminNewPerimeter} className={buttonStyles()}>
          Nova versão
        </Link>
      </div>
      <p className="mt-3 text-sm text-gray-500">
        Cada nova versão do perímetro fica registrada na auditoria (UC07, RNF11).
      </p>
    </main>
  );
}

async function VersaoVigente() {
  await exigirPerfil("ADMIN");
  const vigente = await buscarPerimetroVigente();
  if (!vigente) return <>Nenhuma versão vigente: o registro de ponto fica bloqueado.</>;

  const desde = formatarData(vigente.ativado_em ?? vigente.created_at, vigente.fuso_horario);
  return (
    <>
      {vigente.nome} · versão {vigente.versao} · ativa desde {desde}
    </>
  );
}

async function Parametros() {
  await exigirPerfil("ADMIN");
  const vigente = await buscarPerimetroVigente();

  return (
    <div className="mt-3 rounded-2xl bg-white px-6 py-5 shadow-sm">
      <p className="text-lg font-bold text-gray-900">
        {vigente ? `${descreverArea(vigente)} · ` : ""}Precisão máx. {PRECISAO_MAXIMA_METROS} m · Amostra máx.{" "}
        {AMOSTRA_MAXIMA_SEGUNDOS} s
      </p>
      <p className="mt-1 text-gray-500">Valores provisórios; calibrar em campo.</p>
    </div>
  );
}

/** Versões propostas aguardando decisão. Sem proposta, a seção não aparece. */
async function Propostas() {
  await exigirPerfil("ADMIN");
  const propostas = await buscarPropostasPerimetro();
  if (propostas.length === 0) return null;

  return (
    <section className="mt-6">
      <h2 className="mb-3 text-sm font-semibold uppercase text-gray-500">Aguardando aprovação</h2>
      <ul className="flex flex-col gap-3">
        {propostas.map((proposta) => (
          <li key={proposta.id} className="rounded-2xl bg-white px-6 py-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xl font-bold text-gray-900">Versão {proposta.versao}</p>
                <p className="mt-2 text-gray-500">
                  {descreverArea(proposta)} · Centro {proposta.latitude_centro}, {proposta.longitude_centro}
                  {proposta.proposto_em && ` · Proposta em ${formatarData(proposta.proposto_em, proposta.fuso_horario)}`}
                </p>
              </div>
              <Badge className="shrink-0" variant="warning">
                Proposta
              </Badge>
            </div>
            <PerimeterProposalDecision className="mt-4" id={proposta.id} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function descreverArea(versao: VersaoPerimetro) {
  return versao.tipo_area === "POLIGONO" || versao.raio_metros === null ? "Área em polígono" : `Raio ${versao.raio_metros} m`;
}

function formatarData(instante: string, fusoHorario: string) {
  return new Date(instante).toLocaleDateString("pt-BR", { timeZone: fusoHorario });
}
