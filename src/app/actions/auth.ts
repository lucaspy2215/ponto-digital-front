"use server";

import { redirect } from "next/navigation";
import { apiFetch, type ErroApi, type RespostaLogin } from "@/lib/api";
import { ROUTES, rotaInicialDoPerfil } from "@/lib/routes";
import { criarSessao, encerrarSessao } from "@/lib/session";

export type EstadoLogin = {
  mensagemErro?: string;
  campo?: "matricula" | "senha";
  matricula?: string;
};

export async function fazerLogin(_estado: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const matricula = String(formData.get("matricula") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (!matricula) return { mensagemErro: "Informe sua matrícula.", campo: "matricula", matricula };
  if (!senha) return { mensagemErro: "Informe sua senha.", campo: "senha", matricula };

  let resposta: Response;
  try {
    resposta = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ matricula, senha }),
    });
  } catch {
    return { mensagemErro: "Não foi possível conectar ao servidor. Tente novamente.", matricula };
  }

  if (!resposta.ok) {
    const erro = (await resposta.json().catch(() => null)) as ErroApi | null;
    if (resposta.status === 401) return { mensagemErro: "Matrícula ou senha inválidas.", matricula };
    if (resposta.status === 400 && erro) {
      const campo = erro.detalhes?.campo === "senha" ? "senha" : "matricula";
      return { mensagemErro: erro.mensagem, campo, matricula };
    }
    return { mensagemErro: "Erro inesperado. Tente novamente mais tarde.", matricula };
  }

  const dados = (await resposta.json()) as RespostaLogin;
  await criarSessao(dados.token, dados.expira_em);
  redirect(rotaInicialDoPerfil(dados.usuario.perfil));
}

export async function sair() {
  await encerrarSessao();
  redirect(ROUTES.login);
}
