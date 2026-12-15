import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { ROUTES } from "@/lib/routes";
import { lerToken } from "@/lib/session";

/**
 * Baixa o comprovante em PDF de um registro de ponto; com `?abrir` mostra no navegador em vez de baixar.
 * Passa pelo Next porque o token fica em cookie httpOnly (o navegador não consegue enviá-lo direto à API).
 */
export async function GET(request: Request, ctx: RouteContext<"/comprovantes/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d+$/.test(id)) return new Response("Comprovante inválido", { status: 400 });

  const token = await lerToken();
  if (!token) redirect(ROUTES.login);

  const resposta = await apiFetch(`/pontos/${id}/comprovante`, {}, token);
  if (resposta.status === 401) redirect(ROUTES.login);
  if (!resposta.ok) return new Response("Não foi possível obter o comprovante", { status: resposta.status });

  const disposicao = resposta.headers.get("Content-Disposition") ?? `attachment; filename="comprovante-${id}.pdf"`;
  const abrir = new URL(request.url).searchParams.has("abrir");

  return new Response(resposta.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": abrir ? disposicao.replace(/^attachment/, "inline") : disposicao,
    },
  });
}
