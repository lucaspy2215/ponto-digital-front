"use client";

import { useSyncExternalStore } from "react";
import { SettingsGroup } from "@/components/ui/SettingsGroup";
import { SettingsRow } from "@/components/ui/SettingsRow";
import { Switch } from "@/components/ui/Switch";

const CHAVE = "bateponto:notificacoes";
const EVENTO = "bateponto:notificacoes";

type Preferencias = { entrada: boolean; saida: boolean; pdfPendente: boolean };

const PADRAO: Preferencias = { entrada: true, saida: true, pdfPendente: true };
const PADRAO_TEXTO = JSON.stringify(PADRAO);

const OPCOES: { chave: keyof Preferencias; label: string }[] = [
  { chave: "entrada", label: "Lembrete de entrada" },
  { chave: "saida", label: "Lembrete de saída" },
  { chave: "pdfPendente", label: "PDF pendente" },
];

/**
 * Preferências de notificação, salvas só neste aparelho (localStorage).
 * Provisório: a API ainda não guarda preferências nem envia notificações.
 */
export function NotificationSettings({ className = "" }: { className?: string }) {
  // useSyncExternalStore: no servidor usa o padrão e no navegador lê o salvo, sem erro de hidratação.
  const texto = useSyncExternalStore(assinar, lerSalvo, () => PADRAO_TEXTO);
  const preferencias = { ...PADRAO, ...(JSON.parse(texto) as Partial<Preferencias>) };

  function alterar(chave: keyof Preferencias, valor: boolean) {
    localStorage.setItem(CHAVE, JSON.stringify({ ...preferencias, [chave]: valor }));
    window.dispatchEvent(new Event(EVENTO));
  }

  return (
    <SettingsGroup title="Notificações" className={className}>
      {OPCOES.map(({ chave, label }) => (
        <SettingsRow key={chave} label={label}>
          <Switch label={label} checked={preferencias[chave]} onChange={(valor) => alterar(chave, valor)} />
        </SettingsRow>
      ))}
    </SettingsGroup>
  );
}

function lerSalvo() {
  try {
    return localStorage.getItem(CHAVE) ?? PADRAO_TEXTO;
  } catch {
    return PADRAO_TEXTO;
  }
}

function assinar(aoMudar: () => void) {
  // "storage" avisa mudanças feitas em outra aba; EVENTO, as desta aba.
  window.addEventListener("storage", aoMudar);
  window.addEventListener(EVENTO, aoMudar);
  return () => {
    window.removeEventListener("storage", aoMudar);
    window.removeEventListener(EVENTO, aoMudar);
  };
}
