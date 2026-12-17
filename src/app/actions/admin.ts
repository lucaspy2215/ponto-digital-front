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

function validarSenha(senha: string) {
  if (senha.length < SENHA_MIN || new TextEncoder().encode(senha).length > SENHA_MAX) {
    return `A senha deve ter entre ${SENHA_MIN} e ${SENHA_MAX} caracteres.`;
  }
  if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) return "A senha deve ter letras e números.";
  return null;
}

function lerId(formData: FormData) {
  const id = Number(formData.get("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Envia uma alteração de conta para a API; devolve a mensagem de erro, ou null se deu certo. */
async function enviarAlteracao(caminho: string, init: RequestInit): Promise<string | null> {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  let resposta: Response;
  try {
    resposta = await apiFetch(caminho, init, token);
  } catch {
    return "Não foi possível conectar ao servidor. Tente novamente.";
  }

  if (resposta.status === 401) redirect(ROUTES.login);
  if (resposta.ok) return null;
  const erro = (await resposta.json().catch(() => null)) as ErroApi | null;
  return erro?.mensagem ?? "Erro inesperado. Tente novamente mais tarde.";
}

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
  const erroSenha = validarSenha(senha);
  if (erroSenha) return { mensagemErro: erroSenha, campo: "senha" };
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

export type ResultadoAlteracaoVinculo = { mensagemErro?: string; sucesso?: string };

/**
 * Desativa ou reativa uma conta (PATCH /admin/usuarios/:id com `ativo`). A conta não é apagada:
 * o histórico continua, e a API recusa a conta desativada em qualquer requisição, mesmo com sessão aberta.
 */
export async function alterarSituacaoVinculo(
  _anterior: ResultadoAlteracaoVinculo,
  formData: FormData,
): Promise<ResultadoAlteracaoVinculo> {
  const id = lerId(formData);
  const ativo = formData.get("ativo");
  if (!id || (ativo !== "true" && ativo !== "false")) return { mensagemErro: "Conta inválida." };

  const erro = await enviarAlteracao(`/admin/usuarios/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ ativo: ativo === "true" }),
  });
  if (erro) return { mensagemErro: erro };

  redirect(`${ROUTES.adminAccounts}/${id}`);
}

/** Define uma nova senha para a conta (PUT /admin/usuarios/:id/senha). */
export async function redefinirSenhaDoVinculo(
  _anterior: ResultadoAlteracaoVinculo,
  formData: FormData,
): Promise<ResultadoAlteracaoVinculo> {
  const id = lerId(formData);
  const senha = String(formData.get("senha") ?? "");
  if (!id) return { mensagemErro: "Conta inválida." };

  const erroSenha = validarSenha(senha);
  if (erroSenha) return { mensagemErro: erroSenha };

  const erro = await enviarAlteracao(`/admin/usuarios/${id}/senha`, { method: "PUT", body: JSON.stringify({ senha }) });
  if (erro) return { mensagemErro: erro };
  return { sucesso: "Senha redefinida. Informe a nova senha ao colaborador." };
}

export type CampoPerimetro = "latitude_centro" | "longitude_centro" | "raio_metros";

export type ResultadoPerimetro = { mensagemErro?: string; campo?: CampoPerimetro };

const CAMPOS_PERIMETRO: readonly CampoPerimetro[] = ["latitude_centro", "longitude_centro", "raio_metros"];

// Mesmos limites da API (PUT /admin/unidades/:id/perimetro).
const RAIO_MIN = 10;
const RAIO_MAX = 10_000;

/** Lê um número do formulário; aceita vírgula decimal. */
function lerNumero(formData: FormData, campo: string) {
  const texto = String(formData.get(campo) ?? "").trim().replace(",", ".");
  return texto === "" ? NaN : Number(texto);
}

/**
 * Propõe uma nova versão do perímetro da unidade (PUT /admin/unidades/:id/perimetro).
 * A API cria a versão como PROPOSTA: a vigente continua valendo até um Admin aprovar a proposta.
 */
export async function publicarPerimetro(_anterior: ResultadoPerimetro, formData: FormData): Promise<ResultadoPerimetro> {
  const unidadeId = lerId(formData);
  const latitude = lerNumero(formData, "latitude_centro");
  const longitude = lerNumero(formData, "longitude_centro");
  const raio = lerNumero(formData, "raio_metros");

  if (!unidadeId) return { mensagemErro: "Unidade inválida." };
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    return { mensagemErro: "A latitude deve estar entre -90 e 90.", campo: "latitude_centro" };
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return { mensagemErro: "A longitude deve estar entre -180 e 180.", campo: "longitude_centro" };
  }
  if (!Number.isInteger(raio) || raio < RAIO_MIN || raio > RAIO_MAX) {
    return { mensagemErro: `O raio deve ser um número inteiro de ${RAIO_MIN} a ${RAIO_MAX} metros.`, campo: "raio_metros" };
  }

  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  let resposta: Response;
  try {
    resposta = await apiFetch(
      `/admin/unidades/${unidadeId}/perimetro`,
      {
        method: "PUT",
        body: JSON.stringify({ latitude_centro: latitude, longitude_centro: longitude, raio_metros: raio }),
      },
      token,
    );
  } catch {
    return { mensagemErro: "Não foi possível conectar ao servidor. Tente novamente." };
  }

  if (resposta.status === 401) redirect(ROUTES.login);

  if (!resposta.ok) {
    const erro = (await resposta.json().catch(() => null)) as ErroApi | null;
    const campo = CAMPOS_PERIMETRO.find((c) => c === erro?.detalhes?.campo);
    return { mensagemErro: erro?.mensagem ?? "Erro inesperado. Tente novamente mais tarde.", campo };
  }

  redirect(ROUTES.adminPerimeter);
}

export type ResultadoDecisaoPerimetro = { mensagemErro?: string };

/**
 * Aprova ou rejeita uma proposta de perímetro (POST /admin/perimetro/:id/aprovar ou /rejeitar).
 * Ao aprovar, a proposta vira a vigente e a anterior fica no histórico. Rejeitar exige motivo.
 * Quem pode aprovar é regra do servidor (pode exigir um segundo Admin): o erro dele é mostrado como veio.
 */
export async function decidirPerimetro(
  _anterior: ResultadoDecisaoPerimetro,
  formData: FormData,
): Promise<ResultadoDecisaoPerimetro> {
  const id = lerId(formData);
  const decisao = formData.get("decisao");
  const motivo = String(formData.get("motivo") ?? "").trim();

  if (!id) return { mensagemErro: "Proposta inválida." };
  if (decisao !== "aprovar" && decisao !== "rejeitar") return { mensagemErro: "Escolha aprovar ou rejeitar." };
  if (decisao === "rejeitar" && !motivo) return { mensagemErro: "Informe o motivo da rejeição." };

  const erro = await enviarAlteracao(`/admin/perimetro/${id}/${decisao}`, {
    method: "POST",
    body: decisao === "rejeitar" ? JSON.stringify({ motivo }) : undefined,
  });
  if (erro) return { mensagemErro: erro };

  redirect(ROUTES.adminPerimeter);
}
