import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccountPasswordForm } from "@/components/AccountPasswordForm";
import { AccountStatusForm } from "@/components/AccountStatusForm";
import { Badge } from "@/components/ui/Badge";
import { DetailsCard } from "@/components/ui/DetailsCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { buscarConta } from "@/lib/admin";
import type { Perfil } from "@/lib/api";
import { PERIMETRO } from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";
import { exigirPerfil } from "@/lib/usuario";

const PERFIL: Record<Perfil, string> = { COLABORADOR: "Colaborador", RH: "RH", ADMIN: "Admin TI" };

export default function AdminAccountPage({ params }: PageProps<"/admin/contas/[id]">) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader title="Vínculo" backHref={ROUTES.adminAccounts} />

      <Suspense fallback={<ContaCarregando />}>
        <Conta params={params} />
      </Suspense>
    </main>
  );
}

async function Conta({ params }: Pick<PageProps<"/admin/contas/[id]">, "params">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const { usuario: logado } = await exigirPerfil("ADMIN");
  const conta = await buscarConta(Number(id));
  if (!conta) notFound();

  const ehPropriaConta = conta.id === logado.id;
  const cadastro = new Intl.DateTimeFormat("pt-BR", { timeZone: PERIMETRO.fusoHorario, dateStyle: "short" }).format(
    new Date(conta.created_at),
  );

  return (
    <>
      <DetailsCard
        className="mt-6"
        header={
          <div className="flex items-start justify-between gap-4">
            <p className="text-xl font-bold text-gray-900">{conta.nome}</p>
            <Badge className="shrink-0" variant={conta.ativo ? "success" : "error"}>
              {conta.ativo ? "Ativo" : "Desativado"}
            </Badge>
          </div>
        }
        items={[
          { label: "Matrícula", value: conta.matricula },
          { label: "Perfil", value: PERFIL[conta.perfil] },
          { label: "Unidade", value: conta.unidade_nome },
          ...(conta.cargo ? [{ label: "Cargo", value: conta.cargo }] : []),
          { label: "Cadastro", value: cadastro },
        ]}
      />

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase text-gray-500">Senha</h2>
        <AccountPasswordForm className="mt-3" id={conta.id} />
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase text-gray-500">Situação do vínculo</h2>
        {ehPropriaConta ? (
          <StatusMessage
            className="mt-3"
            variant="warning"
            title="Esta é a sua conta"
            description="Você não pode desativar o seu próprio vínculo."
          />
        ) : (
          <AccountStatusForm className="mt-3" id={conta.id} ativo={conta.ativo} />
        )}
        <p className="mt-3 text-sm text-gray-500">
          A conta não é apagada: o histórico de batidas é mantido conforme a política de retenção (RF11).
        </p>
      </section>
    </>
  );
}

function ContaCarregando() {
  return (
    <div className="mt-6 flex flex-col gap-3" aria-busy="true">
      <div className="h-64 animate-pulse rounded-2xl bg-white/60" />
      <div className="h-14 animate-pulse rounded-xl bg-white/60" />
    </div>
  );
}
