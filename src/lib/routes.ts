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
  /** Lista e formulário; acompanhamento de uma solicitação: `${ROUTES.adjustment}/${id}`. */
  adjustment: "/adjustment",
  settings: "/settings",
  rhHome: "/rh",
  rhAdjustments: "/rh/ajustes",
  rhRecords: "/rh/registros",
  adminHome: "/admin",
  adminAccounts: "/admin/contas",
  adminPerimeter: "/admin/perimetro",
} as const;

/** Rotas que exigem sessão (verificadas no proxy). */
export const PROTECTED_ROUTES = [ROUTES.home, ROUTES.timeClock, ROUTES.history, ROUTES.receipts, ROUTES.adjustment, ROUTES.settings, ROUTES.rhHome, ROUTES.adminHome];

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

/** Itens da navegação inferior do administrador de TI. */
export const NAV_ITEMS_ADMIN: readonly NavItem[] = [
  { label: "Início", href: ROUTES.adminHome },
  { label: "Contas", href: ROUTES.adminAccounts },
  { label: "Perímetro", href: ROUTES.adminPerimeter },
  { label: "Config", href: ROUTES.settings },
];

/** Abas da navegação conforme o perfil (perfis sem lista própria usam a do colaborador). */
export function navItemsDoPerfil(perfil: string) {
  if (perfil === "RH") return NAV_ITEMS_RH;
  if (perfil === "ADMIN") return NAV_ITEMS_ADMIN;
  return NAV_ITEMS;
}

/** Tela inicial após o login, conforme o perfil. */
export function rotaInicialDoPerfil(perfil: string) {
  if (perfil === "RH") return ROUTES.rhHome;
  if (perfil === "ADMIN") return ROUTES.adminHome;
  return ROUTES.timeClock;
}
