const API_URL = process.env.API_URL ?? "http://localhost:3000";

export type ErroApi = { codigo: string; mensagem: string; detalhes?: { campo?: string } };

export type RespostaLogin = {
  token: string;
  tipo: "Bearer";
  expira_em: string;
  usuario: { id: number; matricula: string; nome: string; perfil: "COLABORADOR" | "RH" | "ADMIN"; unidade_id: number };
};

export type RespostaMe = {
  usuario: { id: number; matricula: string; nome: string; perfil: string; cargo: string | null; unidade_nome: string };
  saldo_horas: null;
  ultima_batida: {
    id: number;
    tipo: "ENTRADA" | "SAIDA";
    instante_utc: string;
    horario_local: string;
    protocolo: string;
    comprovante_status: StatusComprovante | null;
  } | null;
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
  /** Aceita, mas a precisão do GPS cruzava a borda da área (GEO03): fica marcada para conferência. */
  borda_incerta: boolean;
  comprovante: { id: number; status: StatusComprovante } | null;
};

export type StatusComprovante = "PENDENTE" | "GERADO" | "FALHA";

export function apiFetch(caminho: string, init: RequestInit = {}, token?: string) {
  const headers = new Headers(init.headers);
  // Upload de arquivo informa o próprio Content-Type; o resto é JSON.
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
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
  /** Fuso usado no horario_local (ex.: "America/Recife"). */
  fuso_horario: string;
  precisao_metros: number | null;
  comprovante_status: StatusComprovante | null;
  /** Instante ISO em que o PDF foi gerado; null enquanto não houver. */
  comprovante_emitido_em: string | null;
  ajuste_status: StatusAjuste | null;
};

/** Resposta de GET /pontos/:id: o item do histórico mais a versão do perímetro usada. */
export type RegistroDetalhado = RegistroHistorico & { perimetro_versao: number };

export type RespostaHistorico = { total: number; registros: RegistroHistorico[] };

/** EM_ANALISE: o RH assumiu a solicitação e ainda não decidiu. */
export type StatusAjuste = "PENDENTE" | "EM_ANALISE" | "APROVADA" | "REJEITADA";

/** Item de GET /ajustes/minhas (mais recente primeiro) e resposta de POST /ajustes. */
export type SolicitacaoAjuste = {
  id: number;
  /** null quando é esquecimento de batida (sem registro original). */
  registro_id: number | null;
  tipo_evento: TipoBatida;
  horario_solicitado_utc: string;
  justificativa: string;
  status: StatusAjuste;
  criado_em: string;
  motivo_decisao?: string | null;
  analisado_em?: string | null;
  /** Anexo da solicitação (GET /ajustes/minhas, GET /ajustes/:id); null quando não há. */
  evidencia?: Evidencia | null;
};

export type Evidencia = { nome: string; tipo: string; tamanho: number };

/** Batida original de uma solicitação (null quando é esquecimento). */
export type RegistroDoAjuste = { id: number; protocolo: string; tipo: TipoBatida; instante_utc: string; horario_local: string };

/** Resposta de GET /ajustes/:id: o item de /ajustes/minhas mais a batida original. */
export type SolicitacaoDetalhada = SolicitacaoAjuste & { registro: RegistroDoAjuste | null };

export type RespostaMeusAjustes = { total: number; ajustes: SolicitacaoAjuste[] };

/** Item de GET /rh/ajustes (mais recente primeiro). */
export type AjusteRH = SolicitacaoAjuste & {
  responsavel_rh_id: number | null;
  colaborador: { id: number; matricula: string; nome: string };
  /** null quando é esquecimento de batida (sem registro original). */
  registro: RegistroDoAjuste | null;
};

export type RespostaAjustesRH = { total: number; ajustes: AjusteRH[] };

/** Resposta de GET /rh/ajustes/:id: a batida original com o que o RH precisa para decidir. */
export type AjusteRHDetalhado = Omit<AjusteRH, "registro"> & {
  registro:
    | (RegistroDoAjuste & {
        latitude: number;
        longitude: number;
        precisao_metros: number | null;
        perimetro_versao: number;
        fuso_horario: string;
        comprovante: { status: StatusComprovante; emitido_em: string | null } | null;
      })
    | null;
  /** Retificação criada na aprovação; null enquanto não houver. */
  retificacao_id: number | null;
};

/** Item de GET /rh/pontos (mais recente primeiro). */
export type RegistroRH = {
  id: number;
  protocolo: string;
  colaborador_matricula: string;
  colaborador_nome: string;
  tipo: TipoBatida;
  instante_utc: string;
  /** "dd/MM/yyyy HH:mm:ss" no fuso da unidade. */
  horario_local: string;
  perimetro_versao: number;
};

export type RespostaPontosRH = { total: number; registros: RegistroRH[] };

export type Perfil = "COLABORADOR" | "RH" | "ADMIN";

/** Item de GET /admin/usuarios. */
export type UsuarioAdmin = {
  id: number;
  matricula: string;
  nome: string;
  perfil: Perfil;
  cargo: string | null;
  unidade_id: number;
  unidade_nome: string;
  ativo: boolean;
  created_at: string;
};

export type RespostaUsuarios = { total: number; usuarios: UsuarioAdmin[] };

/** Versão do perímetro de uma unidade (GET /admin/unidades/:id/versoes). */
export type VersaoPerimetro = {
  id: number;
  nome: string;
  fuso_horario: string;
  latitude_centro: number;
  longitude_centro: number;
  /** null quando a área é um polígono. */
  raio_metros: number | null;
  tipo_area: "CIRCULO" | "POLIGONO";
  versao: number;
  vigente: boolean;
  /** Nova versão nasce PROPOSTA e só vale depois de aprovada; a anterior vira SUBSTITUIDA. */
  status: "VIGENTE" | "PROPOSTA" | "REJEITADA" | "SUBSTITUIDA";
  proposto_por: number | null;
  proposto_em: string | null;
  motivo_rejeicao: string | null;
  ativado_em: string | null;
  created_at: string;
};
