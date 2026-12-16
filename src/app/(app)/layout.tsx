import { Suspense } from "react";
import { BottomNav } from "@/components/BottomNav";
import { navItemsDoPerfil } from "@/lib/routes";
import { buscarUsuarioLogado } from "@/lib/usuario";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))]">{children}</div>
      <Suspense>
        <NavDoPerfil />
      </Suspense>
    </>
  );
}

// As abas dependem do perfil da conta (GET /auth/me, já em cache na requisição).
async function NavDoPerfil() {
  const { usuario } = await buscarUsuarioLogado();
  return <BottomNav items={navItemsDoPerfil(usuario.perfil)} />;
}
