import { cache } from "react";
import { redirect } from "next/navigation";
import { apiFetch, type RespostaAjustesRH, type StatusAjuste } from "@/lib/api";
import { PERIMETRO } from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

/**
 * Fila de solicitações de ajuste para o RH (GET /rh/ajustes), mais recente primeiro.
 * Sem perfil RH (403), volta para o início do colaborador.
 * Em cache() para a tela usar a mesma resposta em vários componentes.
 */
export const buscarAjustesRH = cache(async (status?: StatusAjuste) => {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const query = status ? `?status=${status}` : "";
  const resposta = await apiFetch(`/rh/ajustes${query}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  // Perfil sem acesso às telas do RH volta para o próprio início.
  if (resposta.status === 403) redirect(ROUTES.home);
  if (!resposta.ok) throw new Error("Falha ao carregar as solicitações de ajuste");

  const { ajustes } = (await resposta.json()) as RespostaAjustesRH;
  return ajustes;
});

/** Instante ISO → "Sex 27/11" no fuso da unidade. */
export function diaDaSemanaEMesDaUnidade(instante: string) {
  const data = new Date(instante);
  const fuso = PERIMETRO.fusoHorario;
  const semana = data.toLocaleDateString("pt-BR", { timeZone: fuso, weekday: "short" }).replace(".", "");
  const diaMes = data.toLocaleDateString("pt-BR", { timeZone: fuso, day: "2-digit", month: "2-digit" });
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)} ${diaMes}`;
}

