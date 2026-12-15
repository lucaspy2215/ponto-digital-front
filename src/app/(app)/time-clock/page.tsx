import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { TimeClockForm } from "@/components/TimeClockForm";
import { ROUTES } from "@/lib/routes";
import { buscarUsuarioLogado } from "@/lib/usuario";

export default function TimeClockPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-green-light px-6 pt-16 pb-10">
      <PageHeader
        title="Registrar ponto"
        backHref={ROUTES.home}
        description={
          <Suspense fallback={<span className="inline-block h-4 w-64 animate-pulse rounded bg-green/10" />}>
            <Matricula />
          </Suspense>
        }
      />

      <TimeClockForm />
    </main>
  );
}

async function Matricula() {
  const { usuario } = await buscarUsuarioLogado();
  return <>Matrícula {usuario.matricula} · carregada da sua conta</>;
}
