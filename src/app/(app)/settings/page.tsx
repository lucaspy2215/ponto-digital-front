import { Suspense } from "react";
import { sair } from "@/app/actions/auth";
import { NotificationSettings } from "@/components/NotificationSettings";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { SettingsGroup } from "@/components/ui/SettingsGroup";
import { SettingsRow } from "@/components/ui/SettingsRow";
import { buscarVersaoDoPerimetro, contarAjustesPendentes } from "@/lib/configuracoes";
import { AMOSTRA_MAXIMA_SEGUNDOS, PRECISAO_MAXIMA_METROS } from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";
import { buscarUsuarioLogado } from "@/lib/usuario";

// Tela comum a todos os perfis (COLABORADOR, RH e ADMIN); o que é de um perfil só aparece para ele.
export default function SettingsPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <Suspense fallback={<CabecalhoCarregando />}>
        <Cabecalho />
      </Suspense>

      <SettingsGroup title="Localização" className="mt-6">
        <SettingsRow label="Captura">Só na batida</SettingsRow>
        <SettingsRow label="Área autorizada">
          <Suspense fallback="Ativa">
            <AreaAutorizada />
          </Suspense>
        </SettingsRow>
        <SettingsRow label="Precisão máx.">{PRECISAO_MAXIMA_METROS} m (provisório)</SettingsRow>
        <SettingsRow label="Amostra máx.">{AMOSTRA_MAXIMA_SEGUNDOS} s (provisório)</SettingsRow>
      </SettingsGroup>

      <NotificationSettings className="mt-6" />

      <SettingsGroup title="Dados e privacidade" className="mt-6">
        <SettingsRow label="Retenção">A definir</SettingsRow>
      </SettingsGroup>

      <Suspense>
        <AreaDoRh />
      </Suspense>

      <form action={sair} className="mt-8">
        <Button type="submit" variant="danger">
          Sair da conta
        </Button>
      </form>
    </main>
  );
}

async function Cabecalho() {
  const { usuario } = await buscarUsuarioLogado();
  return <PageHeader title="Configurações" description={`Matrícula ${usuario.matricula} · Projeto UNINASSAU`} />;
}

/** A versão só vem para RH e ADMIN; para o colaborador mostra apenas "Ativa". */
async function AreaAutorizada() {
  const versao = await buscarVersaoDoPerimetro();
  return versao ? `Ativa · versão ${versao}` : "Ativa";
}

/** Só para o perfil RH (as APIs de análise de ajustes e de exportação são exclusivas dele). */
async function AreaDoRh() {
  const { usuario } = await buscarUsuarioLogado();
  if (usuario.perfil !== "RH") return null;

  const pendentes = await contarAjustesPendentes();
  return (
    <SettingsGroup title="Área do RH" className="mt-6">
      <SettingsRow label="Análise de ajustes" href={ROUTES.rhAdjustments}>
        {pendentes === null ? "—" : `${pendentes} ${pendentes === 1 ? "pendente" : "pendentes"}`}
      </SettingsRow>
      {/* A exportação (CSV) é exclusiva do RH e fica em Consultar registros. */}
      <SettingsRow label="Exportar registros" href={ROUTES.rhRecords}>
        CSV
      </SettingsRow>
    </SettingsGroup>
  );
}

function CabecalhoCarregando() {
  return (
    <div aria-busy="true">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-green/10" />
      <div className="mt-3 h-5 w-64 animate-pulse rounded bg-green/10" />
    </div>
  );
}
