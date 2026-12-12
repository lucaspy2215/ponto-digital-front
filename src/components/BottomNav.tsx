"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/routes";

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-md border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const ativo = pathname === item.href || pathname.startsWith(`${item.href}/`);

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
