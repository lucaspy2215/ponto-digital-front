import Link from "next/link";
import { Suspense } from "react";
import { AccountsFilters } from "@/components/AccountsFilters";
import { buttonStyles } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { RecordCard } from "@/components/ui/RecordCard";
import { buscarContas, lerPerfil, lerSituacaoDaConta, type FiltrosContas } from "@/lib/admin";
import type { Perfil, UsuarioAdmin } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { exigirPerfil } from "@/lib/usuario";

const PERFIL: Record<Perfil, { texto: string; variant: "neutral" | "success" }> = {
  COLABORADOR: { texto: "Colaborador", variant: "neutral" },
  RH: { texto: "RH", variant: "success" },
  ADMIN: { texto: "Admin TI", variant: "success" },
};

export default function AdminAccountsPage({ searchParams }: PageProps<"/admin/contas">) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader
        title="Contas e vínculos"
        description="Perfis: colaborador, RH e administrador"
        backHref={ROUTES.adminHome}
      />

      <Suspense fallback={<ListaCarregando />}>
        <Contas searchParams={searchParams} />
      </Suspense>

      <Link href={ROUTES.adminNewAccount} className={`mt-8 ${buttonStyles({ size: "lg" })}`}>
        Cadastrar vínculo
      </Link>
      <p className="mt-3 text-sm text-gray-500">
        Desativar bloqueia novas sessões e registros. O histórico é mantido conforme a política de retenção (RF11).
      </p>
    </main>
  );
}

async function Contas({ searchParams }: Pick<PageProps<"/admin/contas">, "searchParams">) {
  // O RH também lê /admin/usuarios na API, mas esta tela é só do Admin.
  await exigirPerfil("ADMIN");
  const parametros = await searchParams;
  const filtros: FiltrosContas = {
    busca: typeof parametros.busca === "string" ? parametros.busca.trim() : "",
    perfil: lerPerfil(parametros.perfil),
    ativo: lerSituacaoDaConta(parametros.situacao),
  };
  const situacao = filtros.ativo === undefined ? "" : filtros.ativo ? "ativas" : "desativadas";

  return (
    <>
      <AccountsFilters className="mt-6" busca={filtros.busca ?? ""} perfil={filtros.perfil ?? ""} situacao={situacao} />

      <Suspense key={`${filtros.busca}-${filtros.perfil}-${filtros.ativo}`} fallback={<ListaCarregando />}>
        <ListaDeContas filtros={filtros} />
      </Suspense>
    </>
  );
}

async function ListaDeContas({ filtros }: { filtros: FiltrosContas }) {
  const contas = await buscarContas(filtros);

  if (contas.length === 0) return <p className="mt-6 text-gray-500">Nenhuma conta encontrada para esses filtros.</p>;

  return (
    <ul className="mt-6 flex flex-col gap-3">
      {contas.map((conta) => (
        <li key={conta.id}>
          <RecordCard
            title={`${conta.nome} · ${conta.matricula}`}
            description={descreverConta(conta)}
            badge={conta.ativo ? PERFIL[conta.perfil].texto : "Desativada"}
            badgeVariant={conta.ativo ? PERFIL[conta.perfil].variant : "error"}
            href={`${ROUTES.adminAccounts}/${conta.id}`}
          />
        </li>
      ))}
    </ul>
  );
}

function descreverConta({ ativo, unidade_nome, cargo }: UsuarioAdmin) {
  if (!ativo) return "Vínculo encerrado";
  return cargo ? `${unidade_nome} · ${cargo}` : unidade_nome;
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
