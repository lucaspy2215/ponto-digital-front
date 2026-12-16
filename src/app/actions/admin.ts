"use server";

import { redirect } from "next/navigation";
import { lerPerfil } from "@/lib/admin";
import { apiFetch, type ErroApi } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

export type CampoVinculo = "nome" | "matricula" | "senha" | "perfil" | "cargo" | "unidade_id";

export type ResultadoCadastroVinculo = { mensagemErro?: string; campo?: CampoVinculo };

const CAMPOS: readonly CampoVinculo[] = ["nome", "matricula", "senha", "perfil", "cargo", "unidade_id"];

// Mesmas regras da API (POST /admin/usuarios), para avisar antes de enviar.
const FORMATO_MATRICULA = /^[A-Za-z0-9]{1,20}$/;
const SENHA_MIN = 8;
const SENHA_MAX = 72;

/** Cadastra uma conta (POST /admin/usuarios). Em caso de sucesso, volta à lista filtrada pela nova matrícula. */
export async function cadastrarVinculo(
  _anterior: ResultadoCadastroVinculo,
  formData: FormData,
): Promise<ResultadoCadastroVinculo> {
  const nome = String(formData.get("nome") ?? "").trim();
  const matricula = String(formData.get("matricula") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");
  const perfil = lerPerfil(formData.get("perfil"));
  const cargo = String(formData.get("cargo") ?? "").trim();
  const unidadeId = Number(formData.get("unidade_id"));

  if (!nome) return { mensagemErro: "Informe o nome completo.", campo: "nome" };
  if (nome.length > 150) return { mensagemErro: "O nome deve ter até 150 caracteres.", campo: "nome" };
  if (!FORMATO_MATRICULA.test(matricula)) {
    return { mensagemErro: "A matrícula deve ter só letras e números (até 20).", campo: "matricula" };
  }
  if (senha.length < SENHA_MIN || new TextEncoder().encode(senha).length > SENHA_MAX) {
    return { mensagemErro: `A senha deve ter entre ${SENHA_MIN} e ${SENHA_MAX} caracteres.`, campo: "senha" };
  }
  if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) {
    return { mensagemErro: "A senha deve ter letras e números.", campo: "senha" };
  }
  if (!perfil) return { mensagemErro: "Escolha o perfil.", campo: "perfil" };
  if (cargo.length > 100) return { mensagemErro: "O cargo deve ter até 100 caracteres.", campo: "cargo" };
  if (!Number.isInteger(unidadeId) || unidadeId <= 0) return { mensagemErro: "Escolha a unidade.", campo: "unidade_id" };

  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  let resposta: Response;
  try {
    resposta = await apiFetch(
      "/admin/usuarios",
      {
        method: "POST",
        body: JSON.stringify({ nome, matricula, senha, perfil, cargo: cargo || null, unidade_id: unidadeId }),
      },
      token,
    );
  } catch {
    return { mensagemErro: "Não foi possível conectar ao servidor. Tente novamente." };
  }

  if (resposta.status === 401) redirect(ROUTES.login);
  if (resposta.status === 403) return { mensagemErro: "Só o administrador pode cadastrar vínculos." };

  if (!resposta.ok) {
    const erro = (await resposta.json().catch(() => null)) as ErroApi | null;
    const campo = CAMPOS.find((c) => c === erro?.detalhes?.campo);
    return { mensagemErro: erro?.mensagem ?? "Erro inesperado. Tente novamente mais tarde.", campo };
  }

  redirect(`${ROUTES.adminAccounts}?busca=${encodeURIComponent(matricula)}`);
}
