import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

/**
 * Baixa a evidência anexada a uma solicitação de ajuste (dono ou RH; a API responde 404 para os demais).
 * Passa pelo Next porque o token fica em cookie httpOnly.
 */
export async function GET(_request: Request, ctx: RouteContext<"/evidencias/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return new Response("Solicitação inválida", { status: 400 });

  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/ajustes/${id}/evidencia`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (!resposta.ok) return new Response("Não foi possível obter a evidência", { status: resposta.status });

  return new Response(resposta.body, {
    headers: {
      "Content-Type": resposta.headers.get("Content-Type") ?? "application/octet-stream",
      "Content-Disposition": resposta.headers.get("Content-Disposition") ?? `attachment; filename="evidencia-${id}"`,
    },
  });
}
