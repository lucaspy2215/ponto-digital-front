import { cache } from "react";
import { redirect } from "next/navigation";
import { apiFetch, type Perfil, type RespostaUsuarios, type UsuarioAdmin, type VersaoPerimetro } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

export type FiltrosContas = { busca?: string; perfil?: Perfil; ativo?: boolean };

export function lerPerfil(valor: unknown): Perfil | undefined {
  return valor === "COLABORADOR" || valor === "RH" || valor === "ADMIN" ? valor : undefined;
}

/** "ativas" → true, "desativadas" → false, outro → sem filtro. */
export function lerSituacaoDaConta(valor: unknown) {
  if (valor === "ativas") return true;
  if (valor === "desativadas") return false;
  return undefined;
}

/** Contas cadastradas (GET /admin/usuarios). Busca aceita parte do nome ou da matrícula. */
export async function buscarContas({ busca, perfil, ativo }: FiltrosContas) {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const filtros = new URLSearchParams();
  if (busca) filtros.set("busca", busca);
  if (perfil) filtros.set("perfil", perfil);
  if (ativo !== undefined) filtros.set("ativo", String(ativo));

  const resposta = await apiFetch(`/admin/usuarios?${filtros}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (!resposta.ok) throw new Error("Falha ao carregar as contas");

  const { usuarios } = (await resposta.json()) as RespostaUsuarios;
  return usuarios;
}

async function consultarAdmin<T>(caminho: string): Promise<T> {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(caminho, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (!resposta.ok) throw new Error(`Falha ao consultar ${caminho}`);
  return (await resposta.json()) as T;
}

/**
 * Versões do perímetro da unidade do usuário logado (vigente, propostas e histórico); null se a unidade
 * não tiver perímetro ativo. O vigente dá a unidade; a lista de versões traz nome, status e datas.
 * Em cache() para a tela usar a mesma resposta em vários componentes.
 */
const buscarVersoesPerimetro = cache(async () => {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch("/admin/perimetro/vigente", {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error("Falha ao carregar o perímetro vigente");
  const { unidade_id } = (await resposta.json()) as { unidade_id: number };

  const { versoes } = await consultarAdmin<{ versoes: VersaoPerimetro[] }>(`/admin/unidades/${unidade_id}/versoes`);
  return versoes;
});

/** Versão vigente do perímetro; null se a unidade não tiver perímetro ativo. */
export async function buscarPerimetroVigente() {
  const versoes = await buscarVersoesPerimetro();
  return versoes?.find((versao) => versao.status === "VIGENTE") ?? null;
}

/** Propostas de nova versão aguardando aprovação, da mais nova para a mais antiga. */
export async function buscarPropostasPerimetro() {
  const versoes = await buscarVersoesPerimetro();
  return (versoes ?? []).filter((versao) => versao.status === "PROPOSTA").sort((a, b) => b.versao - a.versao);
}

/** Unidades vigentes, para vincular uma conta (GET /admin/unidades). */
export async function buscarUnidades() {
  const { unidades } = await consultarAdmin<{ unidades: VersaoPerimetro[] }>("/admin/unidades");
  return unidades;
}

/** Uma conta (GET /admin/usuarios/:id); null se não existir. */
export async function buscarConta(id: number) {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/admin/usuarios/${id}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error("Falha ao carregar a conta");
  return (await resposta.json()) as UsuarioAdmin;
}
