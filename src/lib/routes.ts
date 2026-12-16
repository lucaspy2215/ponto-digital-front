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
  rhHome: "/rh",
  rhAdjustments: "/rh/ajustes",
  rhRecords: "/rh/registros",
} as const;

/** Rotas que exigem sessão (verificadas no proxy). */
export const PROTECTED_ROUTES = [ROUTES.home, ROUTES.timeClock, ROUTES.history, ROUTES.receipts, ROUTES.adjustment, ROUTES.settings, ROUTES.rhHome];

export type NavItem = { label: string; href: string };

/** Itens da navegação inferior do colaborador, na ordem exibida. */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: "Início", href: ROUTES.home },
  { label: "Ponto", href: ROUTES.timeClock },
  { label: "Histórico", href: ROUTES.history },
  { label: "Config", href: ROUTES.settings },
];

/** Itens da navegação inferior do RH. */
export const NAV_ITEMS_RH: readonly NavItem[] = [
  { label: "Início", href: ROUTES.rhHome },
  { label: "Ajustes", href: ROUTES.rhAdjustments },
  { label: "Registros", href: ROUTES.rhRecords },
  { label: "Config", href: ROUTES.settings },
];

/** Abas da navegação conforme o perfil (perfis sem lista própria usam a do colaborador). */
export function navItemsDoPerfil(perfil: string) {
  return perfil === "RH" ? NAV_ITEMS_RH : NAV_ITEMS;
}

/** Tela inicial após o login, conforme o perfil. */
export function rotaInicialDoPerfil(perfil: string) {
  return perfil === "RH" ? ROUTES.rhHome : ROUTES.timeClock;
}
