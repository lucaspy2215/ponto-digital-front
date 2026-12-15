"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { codigoDaSolicitacao, horarioDaUnidadeParaIso } from "@/lib/ajustes";
import { apiFetch, type ErroApi, type SolicitacaoAjuste } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

export type ResultadoSolicitacaoAjuste = {
  ajuste?: SolicitacaoAjuste;
  /** Código exibido ao usuário (ex.: "SOL-0007"). */
  codigo?: string;
  mensagemErro?: string;
};

const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_HORA = /^\d{2}:\d{2}$/;

/** Envia uma solicitação de ajuste (POST /ajustes). O horário é interpretado no fuso da unidade. */
export async function solicitarAjuste(
  _anterior: ResultadoSolicitacaoAjuste,
  formData: FormData,
): Promise<ResultadoSolicitacaoAjuste> {
  const data = String(formData.get("data") ?? "");
  const horario = String(formData.get("horario") ?? "");
  const tipo = formData.get("tipo");
  const motivo = String(formData.get("motivo") ?? "").trim();

  if (!FORMATO_DATA.test(data)) return { mensagemErro: "Informe a data da batida." };
  if (tipo !== "ENTRADA" && tipo !== "SAIDA") return { mensagemErro: "Escolha o tipo da batida." };
  if (!FORMATO_HORA.test(horario)) return { mensagemErro: "Informe o horário pretendido." };
  if (!motivo) return { mensagemErro: "Descreva o motivo do ajuste." };

  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  let resposta: Response;
  try {
    resposta = await apiFetch(
      "/ajustes",
      {
        method: "POST",
        body: JSON.stringify({
          tipo_evento: tipo,
          horario_solicitado_utc: horarioDaUnidadeParaIso(data, horario),
          justificativa: motivo,
        }),
      },
      token,
    );
  } catch {
    return { mensagemErro: "Não foi possível conectar ao servidor. Tente novamente." };
  }

  if (resposta.status === 401) redirect(ROUTES.login);

  if (!resposta.ok) {
    const erro = (await resposta.json().catch(() => null)) as ErroApi | null;
    return { mensagemErro: erro?.mensagem ?? "Erro inesperado. Tente novamente mais tarde." };
  }

  // Atualiza a lista de solicitações recentes da tela.
  refresh();
  const ajuste = (await resposta.json()) as SolicitacaoAjuste;
  return { ajuste, codigo: codigoDaSolicitacao(ajuste.id) };
}
