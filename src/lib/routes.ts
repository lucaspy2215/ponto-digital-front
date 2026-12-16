/** Caminhos das telas do app. Use sempre estas constantes em links e redirecionamentos. */
export const ROUTES = {
  login: "/login",
  home: "/home",
  timeClock: "/time-clock",
  history: "/history",
  /** Comprovante de uma batida: `${ROUTES.receipts}/${id}`. */
  receipts: "/receipts",
  /** Lista e formulário; acompanhamento de uma solicitação: `${ROUTES.adjustment}/${id}`. */
  adjustment: "/adjustment",
  settings: "/settings",
  /** Download da evidência de uma solicitação de ajuste: `${ROUTES.evidence}/${id}`. */
  evidence: "/evidencias",
  rhHome: "/rh",
  rhAdjustments: "/rh/ajustes",
  rhRecords: "/rh/registros",
  adminHome: "/admin",
  adminAccounts: "/admin/contas",
  adminNewAccount: "/admin/contas/novo",
  adminPerimeter: "/admin/perimetro",
  adminNewPerimeter: "/admin/perimetro/nova",
} as const;

export type Perfil = "COLABORADOR" | "RH" | "ADMIN";

export const PERFIS: readonly Perfil[] = ["COLABORADOR", "RH", "ADMIN"];

// Só o colaborador bate ponto, abre comprovante e pede ajuste (UC02, UC04, UC05).
const COLABORADOR: readonly Perfil[] = ["COLABORADOR"];

/** Rotas que exigem sessão e os perfis que podem abri-las (verificadas no proxy). Vale para as sub-rotas. */
export const ROUTE_ACCESS: Readonly<Record<string, readonly Perfil[]>> = {
  [ROUTES.home]: COLABORADOR,
  [ROUTES.timeClock]: COLABORADOR,
  [ROUTES.history]: COLABORADOR,
  [ROUTES.receipts]: COLABORADOR,
  [ROUTES.adjustment]: COLABORADOR,
  [ROUTES.settings]: PERFIS,
  // O colaborador baixa a própria evidência; o RH, a de quem pediu o ajuste.
  [ROUTES.evidence]: ["COLABORADOR", "RH"],
  [ROUTES.rhHome]: ["RH"],
  [ROUTES.adminHome]: ["ADMIN"],
};

export const PROTECTED_ROUTES = Object.keys(ROUTE_ACCESS);

/** Perfis permitidos no caminho, ou `undefined` se a rota for pública. */
export function perfisDaRota(pathname: string) {
  const rota = PROTECTED_ROUTES.find((r) => pathname === r || pathname.startsWith(`${r}/`));
  return rota ? ROUTE_ACCESS[rota] : undefined;
}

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
