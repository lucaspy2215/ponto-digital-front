import { Suspense } from "react";
import { BottomNav } from "@/components/BottomNav";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))]">{children}</div>
      <Suspense>
        <BottomNav />
      </Suspense>
    </>
  );
}
