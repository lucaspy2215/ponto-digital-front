import { redirect } from "next/navigation";
import { apiFetch, type RespostaMeusAjustes, type SolicitacaoDetalhada, type StatusAjuste } from "@/lib/api";
import { PERIMETRO } from "@/lib/perimetro";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

/** Solicitações de ajuste do usuário logado (mais recente primeiro). Só colaboradores têm; outros perfis recebem lista vazia. */
export async function buscarMeusAjustes() {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch("/ajustes/minhas", {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (resposta.status === 403) return [];
  if (!resposta.ok) throw new Error("Falha ao carregar as solicitações de ajuste");

  const { ajustes } = (await resposta.json()) as RespostaMeusAjustes;
  return ajustes;
}

/** Uma solicitação do usuário logado (GET /ajustes/:id); undefined se não existir ou for de outra pessoa. */
export async function buscarMinhaSolicitacao(id: number) {
  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/ajustes/${id}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  // A API responde 404 também para solicitação de outra pessoa.
  if (resposta.status === 404 || resposta.status === 403) return undefined;
  if (!resposta.ok) throw new Error("Falha ao carregar a solicitação de ajuste");

  return (await resposta.json()) as SolicitacaoDetalhada;
}

/** 2048 → "2 KB" */
export function descreverTamanho(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/**
 * Data ("yyyy-MM-dd") e hora ("HH:mm") no fuso da unidade → ISO com o deslocamento do fuso
 * (ex.: "2026-12-01T08:00:00-03:00"), formato que a API exige para não confundir com UTC.
 */
export function horarioDaUnidadeParaIso(data: string, hora: string) {
  const comoUtc = new Date(`${data}T${hora}:00Z`);
  const deslocamento = new Intl.DateTimeFormat("en-US", { timeZone: PERIMETRO.fusoHorario, timeZoneName: "longOffset" })
    .formatToParts(comoUtc)
    .find((parte) => parte.type === "timeZoneName")?.value;
  const sufixo = !deslocamento || deslocamento === "GMT" ? "Z" : deslocamento.replace("GMT", "");
  return `${data}T${hora}:00${sufixo}`;
}

/** Instante ISO → "dd/MM" no fuso da unidade. */
export function diaEMesDaUnidade(instante: string) {
  return new Date(instante).toLocaleDateString("pt-BR", { timeZone: PERIMETRO.fusoHorario, day: "2-digit", month: "2-digit" });
}

/** Ainda sem decisão do RH: pendente ou em análise. */
export function estaEmAberto(status: StatusAjuste) {
  return status === "PENDENTE" || status === "EM_ANALISE";
}

/** 7 → "SOL-0007" */
export function codigoDaSolicitacao(id: number) {
  return `SOL-${String(id).padStart(4, "0")}`;
}
