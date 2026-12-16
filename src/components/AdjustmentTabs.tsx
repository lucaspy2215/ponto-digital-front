"use client";

import { useRouter } from "next/navigation";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ROUTES } from "@/lib/routes";

export type AbaAjustes = "pendentes" | "decididos";

type AdjustmentTabsProps = {
  aba: AbaAjustes;
  pendentes: number;
  className?: string;
};

/** Abas Pendentes / Decididos da análise de ajustes, guardadas na URL (?aba=). */
export function AdjustmentTabs({ aba, pendentes, className = "" }: AdjustmentTabsProps) {
  const router = useRouter();
  const opcoes = [
    { value: "pendentes", label: `Pendentes (${pendentes})` },
    { value: "decididos", label: "Decididos" },
  ] as const;

  return (
    <SegmentedControl
      name="aba"
      label="Solicitações"
      options={opcoes}
      value={aba}
      onChange={(valor) => router.replace(`${ROUTES.rhAdjustments}?aba=${valor}`)}
      className={className}
    />
  );
}
