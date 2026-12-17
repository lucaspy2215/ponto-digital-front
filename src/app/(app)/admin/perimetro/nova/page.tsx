import { Suspense } from "react";
import { PerimeterForm } from "@/components/PerimeterForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { buscarPerimetroVigente } from "@/lib/admin";
import { ROUTES } from "@/lib/routes";
import { exigirPerfil } from "@/lib/usuario";

export default function AdminNewPerimeterPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader
        title="Nova versão do perímetro"
        description="A área autorizada é um círculo: centro (latitude e longitude) e raio em metros."
        backHref={ROUTES.adminPerimeter}
      />

      <Suspense fallback={<FormularioCarregando />}>
        <Formulario />
      </Suspense>
    </main>
  );
}

async function Formulario() {
  await exigirPerfil("ADMIN");
  const vigente = await buscarPerimetroVigente();

  if (!vigente) {
    return (
      <StatusMessage
        className="mt-6"
        variant="warning"
        title="Nenhuma versão vigente"
        description="A unidade está sem perímetro ativo. Fale com o suporte técnico para cadastrar o primeiro."
      />
    );
  }

  return (
    <>
      <p className="mt-6 text-gray-500">
        Partindo da versão {vigente.versao} de {vigente.nome}. Os campos vêm preenchidos com os valores atuais. A
        nova versão fica como proposta até ser aprovada.
      </p>
      <PerimeterForm
        className="mt-4"
        unidadeId={vigente.id}
        latitude={vigente.latitude_centro}
        longitude={vigente.longitude_centro}
        raioMetros={vigente.raio_metros}
      />
    </>
  );
}

function FormularioCarregando() {
  return (
    <div className="mt-6 flex flex-col gap-5" aria-busy="true">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-14 animate-pulse rounded-xl bg-white/60" />
      ))}
    </div>
  );
}
