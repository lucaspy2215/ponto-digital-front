import { NextResponse, type NextRequest } from "next/server";
import { PROTECTED_ROUTES, ROUTES } from "@/lib/routes";

const SESSION_COOKIE = "session";

// Checagem otimista (só presença do cookie). A validação real do token é feita pela API em /auth/me.
export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const temSessao = Boolean(req.cookies.get(SESSION_COOKIE)?.value);

  if (PROTECTED_ROUTES.some((rota) => pathname.startsWith(rota)) && !temSessao) {
    return NextResponse.redirect(new URL(ROUTES.login, req.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
