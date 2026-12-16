import { cache } from "react";
import { redirect } from "next/navigation";
import { apiFetch, type AjusteRHDetalhado, type RegistroRH, type RespostaAjustesRH, type RespostaPontosRH, type StatusAjuste } from "@/lib/api";
import { diasSemSaida } from "@/lib/historico";
import { PERIMETRO } from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";
import { exigirPerfil } from "@/lib/usuario";

/**
 * Fila de solicitações de ajuste para o RH (GET /rh/ajustes), mais recente primeiro.
 * Só para o perfil RH: os demais vão para o início do próprio perfil.
 * Em cache() para a tela usar a mesma resposta em vários componentes.
 */
export const buscarAjustesRH = cache(async (status?: StatusAjuste) => {
  // Outros perfis vão para o próprio início (a API recusaria com 403 de qualquer forma).
  await exigirPerfil("RH");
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

/** Uma solicitação com os dados completos para a decisão (GET /rh/ajustes/:id); undefined se não existir. */
export async function buscarAjusteRH(id: number) {
  await exigirPerfil("RH");
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/rh/ajustes/${id}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (resposta.status === 403) redirect(ROUTES.home);
  if (resposta.status === 404) return undefined;
  if (!resposta.ok) throw new Error("Falha ao carregar a solicitação de ajuste");

  return (await resposta.json()) as AjusteRHDetalhado;
}

/** Instante ISO → "17:45" no fuso da unidade. */
export function horaDaUnidade(instante: string) {
  return new Date(instante).toLocaleTimeString("pt-BR", {
    timeZone: PERIMETRO.fusoHorario,
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Instante ISO → "Sex 27/11" no fuso da unidade. */
export function diaDaSemanaEMesDaUnidade(instante: string) {
  const data = new Date(instante);
  const fuso = PERIMETRO.fusoHorario;
  const semana = data.toLocaleDateString("pt-BR", { timeZone: fuso, weekday: "short" }).replace(".", "");
  const diaMes = data.toLocaleDateString("pt-BR", { timeZone: fuso, day: "2-digit", month: "2-digit" });
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)} ${diaMes}`;
}

/** Situação de um colaborador no período, pela quantidade de ocorrências. */
export type SituacaoColaborador = "EM_DIA" | "ATENCAO" | "REVISAR";

/** A partir desta quantidade de ocorrências no período, o colaborador fica em "Revisar". */
const OCORRENCIAS_PARA_REVISAR = 3;

export type ResumoColaborador = {
  matricula: string;
  nome: string;
  batidas: number;
  ocorrencias: number;
  situacao: SituacaoColaborador;
};

/**
 * Filtros da consulta do RH: mês ("yyyy-MM") e busca livre.
 * Busca só com dígitos vai como matrícula (exata); qualquer outra, como parte do nome.
 */
export function montarFiltrosRH(mes: string, busca?: string) {
  const [ano, numero] = mes.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(ano, numero, 0)).getUTCDate();
  const filtros = new URLSearchParams({ dataInicio: `${mes}-01`, dataFim: `${mes}-${ultimoDia}` });

  const termo = busca?.trim();
  if (termo) filtros.set(/^\d+$/.test(termo) ? "matricula" : "nome", termo);
  return filtros;
}

/** Batidas das pessoas do escopo do RH (GET /rh/pontos). */
export async function buscarRegistrosRH(filtros: URLSearchParams) {
  // A API também libera /rh/pontos para ADMIN, mas esta consulta é tela do RH.
  await exigirPerfil("RH");
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/rh/pontos?${filtros}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (resposta.status === 403) redirect(ROUTES.home);
  if (!resposta.ok) throw new Error("Falha ao carregar os registros");

  const { registros } = (await resposta.json()) as RespostaPontosRH;
  return registros;
}

/**
 * Agrupa as batidas por colaborador (ordem alfabética).
 * Ocorrência = dia sem saída, mesma regra do Histórico do colaborador.
 */
export function resumirPorColaborador(registros: RegistroRH[]): ResumoColaborador[] {
  const porMatricula = new Map<string, RegistroRH[]>();
  for (const registro of registros) {
    const lista = porMatricula.get(registro.colaborador_matricula) ?? [];
    lista.push(registro);
    porMatricula.set(registro.colaborador_matricula, lista);
  }

  return [...porMatricula.values()]
    .map((batidas) => {
      const ocorrencias = diasSemSaida(batidas).size;
      const situacao: SituacaoColaborador =
        ocorrencias === 0 ? "EM_DIA" : ocorrencias < OCORRENCIAS_PARA_REVISAR ? "ATENCAO" : "REVISAR";
      return {
        matricula: batidas[0].colaborador_matricula,
        nome: batidas[0].colaborador_nome,
        batidas: batidas.length,
        ocorrencias,
        situacao,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export function lerSituacao(valor: unknown): SituacaoColaborador | undefined {
  return valor === "EM_DIA" || valor === "ATENCAO" || valor === "REVISAR" ? valor : undefined;
}
