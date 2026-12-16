import { Suspense } from "react";
import Form from "next/form";
import { Avatar } from "@/components/ui/Avatar";
import { BalanceCard } from "@/components/BalanceCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ShortcutCard } from "@/components/ui/ShortcutCard";
import type { RespostaMe } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { buscarUsuarioLogado } from "@/lib/usuario";

const TIPO_BATIDA = { ENTRADA: "Entrada", SAIDA: "Saída" } as const;

// Usado quando o colaborador ainda não tem cargo cadastrado.
const DESCRICAO_POR_PERFIL: Record<string, string> = {
  COLABORADOR: "Colaborador",
  RH: "Recursos Humanos",
  ADMIN: "Administrador",
};

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16">
      <Suspense fallback={<SaudacaoCarregando />}>
        <Saudacao />
      </Suspense>

      <section className="mt-6 pb-10">
        <h2 className="mb-3 text-sm font-semibold uppercase text-gray-500">Atalhos</h2>
        <Form action={ROUTES.timeClock}>
          <Button type="submit" size="lg">
            Registrar ponto
          </Button>
        </Form>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <ShortcutCard href={ROUTES.history} title="Batidas do mês" description="Histórico e situação do PDF" />
          <ShortcutCard href={ROUTES.adjustment} title="Solicitar ajuste" description="Corrigir uma marcação" />
        </div>

        <Suspense fallback={<div className="mt-4 h-24 animate-pulse rounded-2xl bg-white/60" />}>
          <UltimoComprovante />
        </Suspense>
      </section>
    </main>
  );
}

async function Saudacao() {
  const { usuario, ultima_batida, saldo_horas } = await buscarUsuarioLogado();
  const descricao = usuario.cargo ?? DESCRICAO_POR_PERFIL[usuario.perfil] ?? usuario.perfil;

  return (
    <>
      <header className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-gray-900">Olá, {usuario.nome}</h1>
          <p className="mt-1 text-gray-500">
            {descricao} · {usuario.matricula}
          </p>
        </div>
        <Avatar nome={usuario.nome} />
      </header>

      <UltimaBatida batida={ultima_batida} />
      <BalanceCard className="mt-4" saldoMinutos={saldo_horas} />
    </>
  );
}

function UltimaBatida({ batida }: { batida: RespostaMe["ultima_batida"] }) {
  if (!batida) {
    return (
      <Card
        className="mt-6"
        label="Última batida"
        title="Nenhuma batida registrada"
        badge="Pendente"
        badgeVariant="warning"
      />
    );
  }

  // horario_local vem como "dd/MM/yyyy HH:mm:ss"
  const [data, hora] = batida.horario_local.split(" ");
  const diaMes = data.slice(0, 5);

  return (
    <Card
      className="mt-6"
      label="Última batida"
      title={`${TIPO_BATIDA[batida.tipo]} · ${diaMes} às ${hora}`}
      badge="Confirmado"
    />
  );
}

async function UltimoComprovante() {
  const { ultima_batida } = await buscarUsuarioLogado();
  const descricao = ultima_batida ? `Protocolo ${ultima_batida.protocolo}` : "Nenhum comprovante ainda";

  return <ShortcutCard className="mt-4" title="Último comprovante" description={descricao} />;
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
