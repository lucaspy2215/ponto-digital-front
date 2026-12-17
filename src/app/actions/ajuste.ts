"use server";

import { redirect } from "next/navigation";
import { horarioDaUnidadeParaIso } from "@/lib/ajustes";
import { apiFetch, type ErroApi, type SolicitacaoAjuste } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

export type ResultadoSolicitacaoAjuste = { mensagemErro?: string };

const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_HORA = /^\d{2}:\d{2}$/;

/** Mesmas regras da API para a evidência (POST /ajustes/:id/evidencia). */
const TIPOS_EVIDENCIA = ["application/pdf", "image/png", "image/jpeg"];
const TAMANHO_MAXIMO_EVIDENCIA = 5 * 1024 * 1024;

/**
 * Envia uma solicitação de ajuste (POST /ajustes). O horário é interpretado no fuso da unidade.
 * Em caso de sucesso, abre a tela de acompanhamento da solicitação criada.
 */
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

  const arquivo = formData.get("evidencia");
  const evidencia = arquivo instanceof File && arquivo.size > 0 ? arquivo : null;
  if (evidencia && !TIPOS_EVIDENCIA.includes(evidencia.type)) {
    return { mensagemErro: "A evidência deve ser um arquivo PDF, PNG ou JPG." };
  }
  if (evidencia && evidencia.size > TAMANHO_MAXIMO_EVIDENCIA) {
    return { mensagemErro: "A evidência deve ter no máximo 5 MB." };
  }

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
    // 409 FOLHA_FECHADA: o mês da batida já foi fechado e o ajuste não entra mais pelo app.
    if (erro?.codigo === "FOLHA_FECHADA") {
      return { mensagemErro: "A folha desse mês já foi fechada. Para corrigir essa batida, fale com o RH." };
    }
    return { mensagemErro: erro?.mensagem ?? "Erro inesperado. Tente novamente mais tarde." };
  }

  const ajuste = (await resposta.json()) as SolicitacaoAjuste;
  const anexou = evidencia ? await enviarEvidencia(ajuste.id, evidencia, token) : true;
  // A solicitação já existe: se o anexo falhar, a tela de acompanhamento avisa.
  redirect(`${ROUTES.adjustment}/${ajuste.id}${anexou ? "" : "?evidencia=falhou"}`);
}

/** Anexa o arquivo à solicitação: o corpo são os bytes do arquivo e o nome vai no header. */
async function enviarEvidencia(id: number, arquivo: File, token: string) {
  try {
    const resposta = await apiFetch(
      `/ajustes/${id}/evidencia`,
      {
        method: "POST",
        body: await arquivo.arrayBuffer(),
        headers: { "Content-Type": arquivo.type, "X-Nome-Arquivo": nomeEmAscii(arquivo.name) },
      },
      token,
    );
    return resposta.ok;
  } catch {
    return false;
  }
}

/** Header HTTP só aceita ASCII: "relatório.pdf" → "relatorio.pdf" (a API troca o que sobrar por "_"). */
function nomeEmAscii(nome: string) {
  return nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7e]/g, "_");
}
