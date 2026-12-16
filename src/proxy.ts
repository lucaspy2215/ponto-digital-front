import { NextResponse, type NextRequest } from "next/server";
import { PERFIS, ROUTES, perfisDaRota, rotaInicialDoPerfil, type Perfil } from "@/lib/routes";

const SESSION_COOKIE = "session";

/**
 * Lê o perfil do JWT sem validar a assinatura (o segredo fica só na API).
 * Retorna `null` se o token estiver malformado, expirado ou com perfil desconhecido.
 */
function perfilDoToken(token: string): Perfil | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as {
      perfil?: unknown;
      exp?: unknown;
    };
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) return null;
    return PERFIS.find((p) => p === payload.perfil) ?? null;
  } catch {
    return null;
  }
}

// Checagem otimista: barra a navegação por perfil, mas quem garante o acesso aos dados é a API (token validado nela).
export default function proxy(req: NextRequest) {
  // A raiz não tem tela própria: o acesso começa pelo login.
  if (req.nextUrl.pathname === "/") return NextResponse.redirect(new URL(ROUTES.login, req.nextUrl));

  const perfis = perfisDaRota(req.nextUrl.pathname);
  if (!perfis) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const perfil = token ? perfilDoToken(token) : null;

  if (!perfil) {
    const resposta = NextResponse.redirect(new URL(ROUTES.login, req.nextUrl));
    if (token) resposta.cookies.delete(SESSION_COOKIE);
    return resposta;
  }

  if (!perfis.includes(perfil)) {
    return NextResponse.redirect(new URL(rotaInicialDoPerfil(perfil), req.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
