import { describe, expect, it } from "vitest";

import { traduzirEventoDoTitan } from "@/lib/analytics/ponte-titan";
import { EVENTOS, limparPayload } from "@/lib/analytics/taxonomia";

/* O funil da triagem do Titan chega à medição pela taxonomia da JB, sem
   duplicar o clique no WhatsApp e sem nada fora da lista de permissão. */
describe("ponte do Titan para a medição", () => {
  it("traduz o funil da triagem", () => {
    expect(traduzirEventoDoTitan({ event: "triage_started", source: "equipamento" })).toEqual({
      evento: "triage_started",
      dados: { etapa: "equipamento" },
    });
    expect(traduzirEventoDoTitan({ event: "triage_completed", equipment: "autoclave", source: "site" })).toEqual({
      evento: "triage_completed",
      dados: { categoria: "autoclave", etapa: "site" },
    });
    expect(traduzirEventoDoTitan({ event: "simulator_used" })?.evento).toBe("downtime_calculated");
    expect(traduzirEventoDoTitan({ event: "phone_clicked" })?.evento).toBe("phone_click");
  });

  it("o clique no WhatsApp não passa aqui: já é medido por data-whatsapp", () => {
    expect(traduzirEventoDoTitan({ event: "whatsapp_click", source: "contato" })).toBeNull();
    expect(traduzirEventoDoTitan({ event: "whatsapp_jeferson" })).toBeNull();
  });

  it("evento desconhecido ou malformado é ignorado", () => {
    expect(traduzirEventoDoTitan({ event: "purchase" })).toBeNull();
    expect(traduzirEventoDoTitan({})).toBeNull();
    expect(traduzirEventoDoTitan(null)).toBeNull();
  });

  it("só identificadores curtos entram no payload", () => {
    const traduzido = traduzirEventoDoTitan({
      event: "equipment_selected",
      equipment: "Autoclave do Dr. Fulano (11) 99999-0000",
      source: "catalogo",
    });
    expect(traduzido?.dados).toEqual({ etapa: "catalogo" });
    const filtro = traduzirEventoDoTitan({ event: "equipment_filter_used", group: "Esterilização" });
    expect(filtro?.dados).toEqual({ resultado: "Esterilização" });
  });

  it("todo evento traduzido existe na taxonomia e passa limpo pela lista de permissão", () => {
    for (const nome of [
      "triage_started",
      "triage_completed",
      "equipment_selected",
      "equipment_filter_used",
      "infrastructure_quote_requested",
      "simulator_used",
      "phone_clicked",
      "email_clicked",
    ]) {
      const traduzido = traduzirEventoDoTitan({ event: nome, equipment: "compressor", source: "triagem" });
      expect(traduzido, nome).not.toBeNull();
      expect(EVENTOS).toContain(traduzido!.evento);
      expect(limparPayload(traduzido!.dados).descartados).toEqual([]);
    }
  });
});
