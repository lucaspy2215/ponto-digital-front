import { redirect } from "next/navigation";
import { apiFetch, type RegistroDetalhado, type RegistroHistorico, type RespostaHistorico, type TipoBatida } from "@/lib/api";
import { PERIMETRO } from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

/** Linha do histórico: uma batida real ou uma saída que faltou (jornada incompleta). */
export type ItemHistorico = {
  chave: string;
  tipo: TipoBatida;
  /** "dd/MM/yyyy" */
  data: string;
  /** "HH:mm:ss"; null quando a marcação não existe. */
  hora: string | null;
  registro?: RegistroHistorico;
};

const FORMATO_MES = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Mês atual ("yyyy-MM") no fuso da unidade. */
export function mesAtual() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: PERIMETRO.fusoHorario, year: "numeric", month: "2-digit" }).format(
    new Date(),
  );
}

/** Lê o mês da URL; se ausente ou inválido, usa o mês atual. */
export function lerMes(valor: unknown) {
  return typeof valor === "string" && FORMATO_MES.test(valor) ? valor : mesAtual();
}

export function lerTipo(valor: unknown): TipoBatida | undefined {
  return valor === "ENTRADA" || valor === "SAIDA" ? valor : undefined;
}

/** Os últimos `quantidade` meses, do atual para trás, no formato "yyyy-MM". */
export function ultimosMeses(quantidade = 12) {
  const [ano, mes] = mesAtual().split("-").map(Number);
  return Array.from({ length: quantidade }, (_, i) => {
    const data = new Date(Date.UTC(ano, mes - 1 - i, 1));
    return data.toISOString().slice(0, 7);
  });
}

/** "2026-12" → "Dezembro de 2026" */
export function nomeDoMes(mes: string) {
  const [ano, numero] = mes.split("-").map(Number);
  const nome = new Date(Date.UTC(ano, numero - 1, 1)).toLocaleDateString("pt-BR", { month: "long", timeZone: "UTC" });
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)} de ${ano}`;
}

/** Batidas do usuário logado no mês ("yyyy-MM"). Sem sessão válida, volta para o login. */
export async function buscarHistorico(mes: string) {
  const [ano, numero] = mes.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(ano, numero, 0)).getUTCDate();
  return consultarHistorico(new URLSearchParams({ dataInicio: `${mes}-01`, dataFim: `${mes}-${ultimoDia}` }));
}

/** Uma batida do usuário logado (GET /pontos/:id); undefined se não existir ou for de outra pessoa. */
export async function buscarRegistro(id: number) {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/pontos/${id}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  // A API responde 404 também para batida de outra pessoa.
  if (resposta.status === 404) return undefined;
  if (!resposta.ok) throw new Error("Falha ao carregar o registro");

  return (await resposta.json()) as RegistroDetalhado;
}

async function consultarHistorico(filtros: URLSearchParams) {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/pontos/meu-historico?${filtros}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (!resposta.ok) throw new Error("Falha ao carregar o histórico");

  const { registros } = (await resposta.json()) as RespostaHistorico;
  return registros;
}

/**
 * Monta as linhas do histórico (mais recente primeiro).
 * Dia anterior a hoje cuja última batida é uma entrada ganha uma linha de saída ausente:
 * jornada incompleta vira ocorrência para o RH e o horário não é preenchido automaticamente.
 */
export function montarItensDoHistorico(registros: RegistroHistorico[]): ItemHistorico[] {
  const semSaida = diasSemSaida(registros);
  const itens: ItemHistorico[] = [];
  const diasVistos = new Set<string>();

  for (const registro of registros) {
    const [data, hora] = registro.horario_local.split(" ");

    if (!diasVistos.has(data)) {
      diasVistos.add(data);
      if (semSaida.has(data)) {
        itens.push({ chave: `ausente-${data}`, tipo: "SAIDA", data, hora: null });
      }
    }

    itens.push({ chave: String(registro.id), tipo: registro.tipo, data, hora, registro });
  }

  return itens;
}

/**
 * Dias ("dd/MM/yyyy") anteriores a hoje cuja última batida é uma entrada: jornada incompleta.
 * Espera as batidas de uma pessoa, da mais recente para a mais antiga.
 */
export function diasSemSaida(registros: Pick<RegistroHistorico, "tipo" | "horario_local">[]) {
  const hoje = new Date().toLocaleDateString("pt-BR", { timeZone: PERIMETRO.fusoHorario });
  const diasVistos = new Set<string>();
  const semSaida = new Set<string>();

  for (const registro of registros) {
    const [data] = registro.horario_local.split(" ");
    // O primeiro registro de cada dia é a última batida dele.
    if (diasVistos.has(data)) continue;
    diasVistos.add(data);
    if (registro.tipo === "ENTRADA" && data !== hoje) semSaida.add(data);
  }

  return semSaida;
}

/** "01/12/2026" → "Ter, 01/12" */
export function descreverDia(data: string) {
  const [dia, mes, ano] = data.split("/").map(Number);
  const semana = new Date(Date.UTC(ano, mes - 1, dia))
    .toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" })
    .replace(".", "");
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)}, ${data.slice(0, 5)}`;
}
