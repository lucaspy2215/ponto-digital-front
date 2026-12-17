"use server";

import { redirect } from "next/navigation";
import { apiFetch, type ErroApi } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

export type ResultadoAnalise = { mensagemErro?: string };

/**
 * O RH assume a solicitação antes de decidir (PATCH /rh/ajustes/:id/iniciar-analise: PENDENTE → EM_ANALISE).
 * O colaborador passa a ver "em análise" no acompanhamento.
 */
export async function iniciarAnalise(_anterior: ResultadoAnalise, formData: FormData): Promise<ResultadoAnalise> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { mensagemErro: "Solicitação inválida." };

  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  let resposta: Response;
  try {
    resposta = await apiFetch(`/rh/ajustes/${id}/iniciar-analise`, { method: "PATCH" }, token);
  } catch {
    return { mensagemErro: "Não foi possível conectar ao servidor. Tente novamente." };
  }

  if (resposta.status === 401) redirect(ROUTES.login);

  if (!resposta.ok) {
    const erro = (await resposta.json().catch(() => null)) as ErroApi | null;
    return { mensagemErro: erro?.mensagem ?? "Erro inesperado. Tente novamente mais tarde." };
  }

  redirect(`${ROUTES.rhAdjustments}?aba=pendentes&id=${id}`);
}

/**
 * Aprova ou rejeita uma solicitação de ajuste (PATCH /rh/ajustes/:id/analisar).
 * Rejeição exige motivo. Em caso de sucesso, abre a solicitação na aba "Decididos".
 */
export async function analisarAjuste(
  _anterior: ResultadoAnalise,
  formData: FormData,
): Promise<ResultadoAnalise> {
  const id = Number(formData.get("id"));
  const decisao = formData.get("decisao");
  const motivo = String(formData.get("motivo") ?? "").trim();

  if (!Number.isInteger(id) || id <= 0) return { mensagemErro: "Solicitação inválida." };
  if (decisao !== "APROVADA" && decisao !== "REJEITADA") return { mensagemErro: "Escolha aprovar ou rejeitar." };
  if (decisao === "REJEITADA" && !motivo) return { mensagemErro: "Informe o motivo da rejeição." };

  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  let resposta: Response;
  try {
    resposta = await apiFetch(
      `/rh/ajustes/${id}/analisar`,
      { method: "PATCH", body: JSON.stringify({ decisao, motivo_decisao: motivo || null }) },
      token,
    );
  } catch {
    return { mensagemErro: "Não foi possível conectar ao servidor. Tente novamente." };
  }

  if (resposta.status === 401) redirect(ROUTES.login);

  if (!resposta.ok) {
    const erro = (await resposta.json().catch(() => null)) as ErroApi | null;
    // 409 FOLHA_FECHADA: só a aprovação é barrada; rejeitar continua permitido.
    if (erro?.codigo === "FOLHA_FECHADA") {
      return { mensagemErro: "A folha desse mês já foi fechada: o ajuste não pode mais ser aprovado. Você ainda pode rejeitá-lo." };
    }
    return { mensagemErro: erro?.mensagem ?? "Erro inesperado. Tente novamente mais tarde." };
  }

  redirect(`${ROUTES.rhAdjustments}?aba=decididos&id=${id}`);
}
