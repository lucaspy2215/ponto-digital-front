const API_URL = process.env.API_URL ?? "http://localhost:3000";

export type ErroApi = { codigo: string; mensagem: string; detalhes?: { campo?: string } };

export type RespostaLogin = {
  token: string;
  tipo: "Bearer";
  expira_em: string;
  usuario: { id: number; matricula: string; nome: string; perfil: "COLABORADOR" | "RH" | "ADMIN"; unidade_id: number };
};

export type RespostaMe = {
  usuario: { id: number; matricula: string; nome: string; perfil: string; unidade_nome: string };
  saldo_horas: null;
  ultima_batida: { id: number; tipo: "ENTRADA" | "SAIDA"; instante_utc: string; horario_local: string; protocolo: string } | null;
};

export type TipoBatida = "ENTRADA" | "SAIDA";

/** Resposta de POST /pontos (só os campos usados no front). */
export type RespostaRegistroPonto = {
  id: number;
  protocolo: string;
  tipo: TipoBatida;
  instante_utc: string;
  /** "dd/MM/yyyy HH:mm:ss" no fuso da unidade. */
  horario_local: string;
  comprovante: { id: number; status: StatusComprovante } | null;
};

export type StatusComprovante = "PENDENTE" | "GERADO" | "FALHA";

export function apiFetch(caminho: string, init: RequestInit = {}, token?: string) {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(`${API_URL}${caminho}`, { ...init, headers, cache: "no-store" });
}

/** Item de GET /pontos/meu-historico (mais recente primeiro). */
export type RegistroHistorico = {
  id: number;
  protocolo: string;
  tipo: TipoBatida;
  instante_utc: string;
  /** "dd/MM/yyyy HH:mm:ss" no fuso da unidade. */
  horario_local: string;
  comprovante_status: StatusComprovante | null;
  ajuste_status: "PENDENTE" | "APROVADA" | "REJEITADA" | null;
};

export type RespostaHistorico = { total: number; registros: RegistroHistorico[] };
