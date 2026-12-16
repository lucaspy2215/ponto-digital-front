import { redirect } from "next/navigation";
import { apiFetch, type RespostaMeusAjustes, type StatusAjuste } from "@/lib/api";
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

/** Uma solicitação do usuário logado; undefined se não existir ou for de outra pessoa. A API não tem rota de detalhe. */
export async function buscarMinhaSolicitacao(id: number) {
  const ajustes = await buscarMeusAjustes();
  return ajustes.find((ajuste) => ajuste.id === id);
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
