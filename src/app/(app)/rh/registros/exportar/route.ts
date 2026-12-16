import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { lerMes } from "@/lib/historico";
import { montarFiltrosRH } from "@/lib/rh";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

/**
 * Baixa o CSV dos registros do escopo do RH com os mesmos filtros da tela (?mes=&busca=).
 * Passa pelo Next porque o token fica em cookie httpOnly. A API registra quem exportou e quando.
 */
export async function GET(request: Request) {
  const parametros = new URL(request.url).searchParams;
  const filtros = montarFiltrosRH(lerMes(parametros.get("mes")), parametros.get("busca") ?? undefined);

  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/rh/pontos/exportar?${filtros}`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (!resposta.ok) return new Response("Não foi possível exportar os registros", { status: resposta.status });

  return new Response(resposta.body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": resposta.headers.get("Content-Disposition") ?? 'attachment; filename="pontos.csv"',
    },
  });
}
