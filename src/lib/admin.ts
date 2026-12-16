import { redirect } from "next/navigation";
import { apiFetch, type Perfil, type RespostaUsuarios } from "@/lib/api";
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
