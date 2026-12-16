import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { TimeClockForm } from "@/components/TimeClockForm";
import { apiFetch } from "@/lib/api";
import type { PerimetroVigente } from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";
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

      <TimeClockForm perimetro={buscarPerimetroVigente()} />
    </main>
  );
}

/**
 * Área vigente da unidade (GET /perimetro/vigente), lida do servidor a cada abertura da tela.
 * Serve só para avisar antes de confirmar: quem decide é o servidor. Em qualquer falha, a tela segue sem o aviso.
 */
async function buscarPerimetroVigente(): Promise<PerimetroVigente | null> {
  const token = await lerToken();
  if (!token) return null;
  try {
    const resposta = await apiFetch("/perimetro/vigente", {}, token);
    return resposta.ok ? ((await resposta.json()) as PerimetroVigente) : null;
  } catch {
    return null;
  }
}

async function Matricula() {
  const { usuario } = await buscarUsuarioLogado();
  return <>Matrícula {usuario.matricula} · carregada da sua conta</>;
}
