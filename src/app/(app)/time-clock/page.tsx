import { Suspense } from "react";
import { redirect } from "next/navigation";
import { sair } from "@/app/actions/auth";
import { Button } from "@/components/Button";
import { apiFetch, type RespostaMe } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

// Tela provisória: valida a sessão com GET /auth/me. O layout real virá na branch da tela de registro de ponto.
export default function RegistroPontoPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-6 bg-green-light p-6">
      <Suspense fallback={<p className="text-gray-500">Carregando...</p>}>
        <DadosUsuario />
      </Suspense>
      <form action={sair}>
        <Button type="submit">Sair</Button>
      </form>
    </main>
  );
}

async function DadosUsuario() {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch("/auth/me", {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (!resposta.ok) throw new Error("Falha ao carregar dados do usuário");

  const { usuario } = (await resposta.json()) as RespostaMe;

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-bold text-gray-900">Olá, {usuario.nome}</h1>
      <p className="text-gray-500">
        Matrícula {usuario.matricula} · {usuario.unidade_nome}
      </p>
    </div>
  );
}
