import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

/** Resposta de GET /admin/perimetro/vigente (só os campos usados no front). */
type PerimetroVigente = { versao: number; vigente: boolean };

async function consultar<T>(caminho: string): Promise<T | null> {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(caminho, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  // 403: o perfil não tem acesso a esse dado; a tela mostra só o que estiver disponível.
  if (!resposta.ok) return null;
  return (await resposta.json()) as T;
}

/** Versão do perímetro vigente da unidade. A API só libera para RH e ADMIN: colaborador recebe null. */
export async function buscarVersaoDoPerimetro() {
  const perimetro = await consultar<PerimetroVigente>("/admin/perimetro/vigente");
  return perimetro?.vigente ? perimetro.versao : null;
}

/** Quantidade de solicitações de ajuste sem decisão (pendentes + em análise; só o perfil RH tem acesso). */
export async function contarAjustesPendentes() {
  // limite=1: só o total interessa, não a lista.
  const [pendentes, emAnalise] = await Promise.all([
    consultar<{ total: number }>("/rh/ajustes?status=PENDENTE&limite=1"),
    consultar<{ total: number }>("/rh/ajustes?status=EM_ANALISE&limite=1"),
  ]);
  if (!pendentes || !emAnalise) return null;
  return pendentes.total + emAnalise.total;
}

/** Quantidade de contas ativas (GET /admin/usuarios?ativo=true; ADMIN e RH têm acesso). */
export async function contarContasAtivas() {
  const resposta = await consultar<{ total: number }>("/admin/usuarios?ativo=true");
  return resposta?.total ?? null;
}
