import { medir } from "@/lib/analytics/cliente";
import type { NomeDeEvento } from "@/lib/analytics/taxonomia";

/* ============================================================================
   Ponte entre o site público (Titan) e a medição

   O renderizador Titan anuncia o funil no navegador com
   `CustomEvent("jb:analytics", { detail: { event, equipment, source, group } })`
   — triagem iniciada, equipamento escolhido, filtro usado, pedido de visita de
   infraestrutura. Até 13/12/2026 ninguém ouvia esse evento: o funil da
   triagem nunca chegava ao GA4, só o clique no WhatsApp (que já é medido por
   `data-whatsapp` em `@/lib/analytics/anuncios`).

   Esta ponte traduz o evento para a taxonomia da JB e chama `medir`, que já
   aplica consentimento, lista de permissão de campos e filtro de dado pessoal.
   O detalhe do Titan só carrega valores enumerados (slug do catálogo, origem e
   grupo de uma lista fechada); mesmo assim, tudo passa pela limpeza.

   O que NÃO passa por aqui:
   - `whatsapp_*`: o clique no WhatsApp já vira `whatsapp_click`, conversão do
     Google Ads e `Contact` da Meta pelo ouvinte de `data-whatsapp`. Medir de
     novo aqui contaria cada conversa duas vezes;
   - qualquer evento fora do mapa abaixo.
   ============================================================================ */

export type DetalheDoTitan = {
  event?: unknown;
  equipment?: unknown;
  source?: unknown;
  group?: unknown;
};

const MAPA: Record<string, NomeDeEvento> = {
  triage_started: "triage_started",
  triage_completed: "triage_completed",
  equipment_selected: "equipment_selected",
  equipment_filter_used: "equipment_filter_used",
  infrastructure_quote_requested: "infrastructure_quote_requested",
  simulator_used: "downtime_calculated",
  phone_clicked: "phone_click",
  email_clicked: "email_click",
};

const IDENTIFICADOR = /^[a-z0-9-]{1,40}$/;

function rotuloSeguro(valor: unknown) {
  return typeof valor === "string" && IDENTIFICADOR.test(valor) ? valor : undefined;
}

/** O evento do Titan na taxonomia da JB, ou `null` quando não deve ser medido. */
export function traduzirEventoDoTitan(
  detalhe: DetalheDoTitan | null | undefined,
): { evento: NomeDeEvento; dados: Record<string, string> } | null {
  if (!detalhe || typeof detalhe.event !== "string") return null;
  const evento = MAPA[detalhe.event];
  if (!evento) return null;

  const dados: Record<string, string> = {};
  const equipamento = rotuloSeguro(detalhe.equipment);
  const origem = rotuloSeguro(detalhe.source);
  if (equipamento) dados.categoria = equipamento;
  if (origem) dados.etapa = origem;
  /* O grupo do filtro é um rótulo do próprio catálogo ("Esterilização"). Vai
     em `resultado` só quando não há equipamento no evento. */
  if (!equipamento && typeof detalhe.group === "string" && detalhe.group.length <= 40) {
    dados.resultado = detalhe.group;
  }
  return { evento, dados };
}

/** Liga a ponte na página. Devolve a função que desliga. */
export function ouvirEventosDoTitan(): () => void {
  const aoAnunciar = (evento: Event) => {
    const traduzido = traduzirEventoDoTitan((evento as CustomEvent<DetalheDoTitan>).detail);
    if (traduzido) medir(traduzido.evento, traduzido.dados);
  };
  window.addEventListener("jb:analytics", aoAnunciar);
  return () => window.removeEventListener("jb:analytics", aoAnunciar);
}
