import { Suspense } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { ShortcutCard } from "@/components/ui/ShortcutCard";
import { StatCard } from "@/components/ui/StatCard";
import { buscarVersaoDoPerimetro, contarContasAtivas } from "@/lib/configuracoes";
import { ROUTES } from "@/lib/routes";
import { exigirPerfil } from "@/lib/usuario";

export default function AdminHomePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <Suspense fallback={<SaudacaoCarregando />}>
        <Saudacao />
      </Suspense>

      <Suspense fallback={<IndicadoresCarregando />}>
        <Indicadores />
      </Suspense>

      <section className="mt-6">
        <h2 className="mb-3 text-sm font-semibold uppercase text-gray-500">Recursos</h2>
        <div className="grid grid-cols-2 gap-4">
          <ShortcutCard
            variant="dark"
            href={ROUTES.adminAccounts}
            title="Contas e vínculos"
            description="Cadastrar e desativar"
          />
          <ShortcutCard
            variant="dark"
            href={ROUTES.adminPerimeter}
            title="Perímetro autorizado"
            description="Versões e testes"
          />
        </div>
      </section>

      <p className="mt-6 text-sm text-gray-500">
        A administração técnica não altera jornadas nem registros de ponto (RF11).
      </p>
    </main>
  );
}

async function Saudacao() {
  // Também barra outros perfis: o RH tem acesso de leitura a /admin/usuarios, mas não a esta tela.
  const { usuario } = await exigirPerfil("ADMIN");

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold text-gray-900">Olá, {usuario.nome}</h1>
        <p className="mt-1 text-gray-500">Administrador de TI · suporte e configuração</p>
      </div>
      <Avatar nome={usuario.nome} />
    </header>
  );
}

async function Indicadores() {
  await exigirPerfil("ADMIN");
  const [versao, contasAtivas] = await Promise.all([buscarVersaoDoPerimetro(), contarContasAtivas()]);

  return (
    <div className="mt-6 grid grid-cols-2 gap-4">
      <StatCard
        label="Perímetro"
        value={versao ? "Ativo" : "Inativo"}
        description={versao ? `versão ${versao}` : "nenhuma versão vigente"}
      />
      <StatCard label="Contas ativas" value={contasAtivas ?? "—"} description="vínculos vigentes" />
    </div>
  );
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

function IndicadoresCarregando() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-4" aria-busy="true">
      {[1, 2].map((n) => (
        <div key={n} className="h-32 animate-pulse rounded-2xl bg-white/60" />
      ))}
    </div>
  );
}
