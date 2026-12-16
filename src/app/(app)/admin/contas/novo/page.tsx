import { Suspense } from "react";
import { AccountForm } from "@/components/AccountForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { buscarUnidades } from "@/lib/admin";
import { ROUTES } from "@/lib/routes";
import { exigirPerfil } from "@/lib/usuario";

export default function AdminNewAccountPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader
        title="Cadastrar vínculo"
        description="A matrícula não pode ser alterada depois. O perfil define o que a conta acessa (RF11)."
        backHref={ROUTES.adminAccounts}
      />

      <Suspense fallback={<FormularioCarregando />}>
        <Formulario />
      </Suspense>
    </main>
  );
}

async function Formulario() {
  await exigirPerfil("ADMIN");
  const unidades = await buscarUnidades();

  if (unidades.length === 0) {
    return (
      <StatusMessage
        className="mt-6"
        variant="warning"
        title="Nenhuma unidade cadastrada"
        description="Cadastre uma unidade com perímetro antes de vincular contas."
      />
    );
  }

  return <AccountForm className="mt-6" unidades={unidades.map(({ id, nome }) => ({ id, nome }))} />;
}

function FormularioCarregando() {
  return (
    <div className="mt-6 flex flex-col gap-5" aria-busy="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} className="h-14 animate-pulse rounded-xl bg-white/60" />
      ))}
    </div>
  );
}
