"use server";

import { redirect } from "next/navigation";
import { apiFetch, type ErroApi, type RespostaRegistroPonto, type TipoBatida } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

export type DadosRegistroPonto = {
  tipo: TipoBatida;
  latitude: number;
  longitude: number;
  precisaoMetros: number;
  /** Mesma chave em tentativas repetidas evita registro duplicado no servidor. */
  chaveIdempotencia: string;
};

export type ResultadoRegistroPonto = {
  registro?: RespostaRegistroPonto;
  mensagemErro?: string;
  /** Código do erro da API (ex.: FORA_DO_PERIMETRO) ou SEM_CONEXAO quando o servidor não respondeu. */
  codigoErro?: string;
};

export async function registrarPonto(dados: DadosRegistroPonto): Promise<ResultadoRegistroPonto> {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  let resposta: Response;
  try {
    resposta = await apiFetch(
      "/pontos",
      {
        method: "POST",
        body: JSON.stringify({
          tipo: dados.tipo,
          latitude: dados.latitude,
          longitude: dados.longitude,
          precisao_metros: dados.precisaoMetros,
          chave_idempotencia: dados.chaveIdempotencia,
        }),
      },
      token,
    );
  } catch {
    return { mensagemErro: "Não foi possível conectar ao servidor. Tente novamente.", codigoErro: "SEM_CONEXAO" };
  }

  if (resposta.status === 401) redirect(ROUTES.login);

  if (!resposta.ok) {
    // A API devolve mensagens prontas para o usuário (ex.: fora da área, precisão baixa).
    const erro = (await resposta.json().catch(() => null)) as ErroApi | null;
    return { mensagemErro: erro?.mensagem ?? "Erro inesperado. Tente novamente mais tarde.", codigoErro: erro?.codigo };
  }

  return { registro: (await resposta.json()) as RespostaRegistroPonto };
}
