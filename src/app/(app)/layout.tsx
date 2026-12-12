import { BottomNav } from "@/components/BottomNav";

// Layout das telas internas (após o login): conteúdo + navegação inferior fixa.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))]">{children}</div>
      <BottomNav />
    </>
  );
}
