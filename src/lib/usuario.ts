import { cache } from "react";
import { redirect } from "next/navigation";
import { apiFetch, type RespostaMe } from "@/lib/api";
import { ROUTES, rotaInicialDoPerfil } from "@/lib/routes";
import { lerToken } from "@/lib/session";

/**
 * Busca o usuário logado em GET /auth/me. Sem sessão válida, volta para o login.
 * Envolvido em cache() para chamar a API uma vez só por requisição, mesmo usado em vários componentes.
 */
export const buscarUsuarioLogado = cache(async () => {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch("/auth/me", {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (!resposta.ok) throw new Error("Falha ao carregar dados do usuário");

  return (await resposta.json()) as RespostaMe;
});

/**
 * Garante que o usuário logado tem o perfil da tela; senão, leva para o início do próprio perfil.
 * Necessário quando a API libera o dado para mais de um perfil (ex.: /admin/usuarios aceita RH).
 */
export async function exigirPerfil(perfil: "RH" | "ADMIN") {
  const dados = await buscarUsuarioLogado();
  if (dados.usuario.perfil !== perfil) redirect(rotaInicialDoPerfil(dados.usuario.perfil));
  return dados;
}
