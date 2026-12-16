/** Caminhos das telas do app. Use sempre estas constantes em links e redirecionamentos. */
export const ROUTES = {
  /** Tela de entrada: escolha do perfil. */
  entry: "/",
  login: "/login",
  home: "/home",
  timeClock: "/time-clock",
  history: "/history",
  /** Comprovante de uma batida: `${ROUTES.receipts}/${id}`. */
  receipts: "/receipts",
  adjustment: "/adjustment",
  settings: "/settings",
} as const;

/** Rotas que exigem sessão (verificadas no proxy). */
export const PROTECTED_ROUTES = [ROUTES.home, ROUTES.timeClock, ROUTES.history, ROUTES.receipts, ROUTES.adjustment, ROUTES.settings];

/** Itens da navegação inferior, na ordem exibida. */
export const NAV_ITEMS = [
  { label: "Início", href: ROUTES.home },
  { label: "Ponto", href: ROUTES.timeClock },
  { label: "Histórico", href: ROUTES.history },
  { label: "Config", href: ROUTES.settings },
] as const;
