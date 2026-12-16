"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/lib/routes";

type BottomNavProps = {
  items: readonly NavItem[];
};

export function BottomNav({ items }: BottomNavProps) {
  const pathname = usePathname();
  // A aba ativa é a de caminho mais específico (ex.: em /rh/ajustes, "Ajustes" e não "Início" /rh).
  const ativa = items
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-md border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const ativo = item.href === ativa;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={ativo ? "page" : undefined}
                className={`relative flex h-16 items-center justify-center text-sm font-semibold ${
                  ativo ? "text-green-dark" : "text-gray-500"
                }`}
              >
                {ativo && (
                  <span aria-hidden="true" className="absolute top-0 h-1 w-10 rounded-full bg-green-dark" />
                )}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
