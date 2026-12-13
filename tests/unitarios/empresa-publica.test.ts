import { describe, expect, it } from "vitest";

import { LISTA_EVOXX } from "@/lib/credenciais-de-marca";
import {
  empresaDasConfiguracoes,
  entidadeDaEmpresa,
  idDaEmpresa,
  lerHorario,
  nomesDosAtendentes,
  numeroInternacional,
} from "@/lib/empresa-publica";
import { SETTING_DEFAULTS, type SettingsMap } from "@/lib/settings";

/* ============================================================================
   Fonte única da identidade pública da JB

   O que estes testes protegem:
   - o painel é a origem de nome, WhatsApps, endereço, horário e ano de início
     em todas as superfícies públicas (antes o Titan tinha tudo fixo no código);
   - campo vazio ou ilegível é omitido — nunca "TODO", "null" ou horário
     presumido;
   - a entidade do JSON-LD não carrega nota, preço ou tipo errado.
   ============================================================================ */

const comAjustes = (ajustes: Partial<SettingsMap>): SettingsMap => ({ ...SETTING_DEFAULTS, ...ajustes }) as SettingsMap;

describe("empresaDasConfiguracoes", () => {
  it("traduz os dados reais da JB do painel", () => {
    const e = empresaDasConfiguracoes(SETTING_DEFAULTS);
    expect(e.nome).toBe("JB Soluções Odontológicas");
    expect(e.desde).toBe("2011");
    expect(e.email).toBe("comercial@jbsolucoesodontologicas.com.br");
    expect(e.atendentes).toEqual([
      { nome: "Jeferson", numero: "5511963417994", exibicao: "(11) 96341-7994" },
      { nome: "Jackson", numero: "5511986038421", exibicao: "(11) 98603-8421" },
    ]);
    expect(e.horarioEstruturado).toEqual({
      dias: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      abre: "08:00",
      fecha: "18:30",
    });
    expect(e.endereco).toMatchObject({ bairro: "Vila dos Remédios", cidade: "São Paulo", uf: "SP" });
    expect(e.area).toBe("São Paulo e região");
    expect(e.redes).toEqual(["https://www.facebook.com/jbsolucoesodontologicas/"]);
    expect(e.credenciais).toEqual([{ marca: "EVOXX", rotulo: "Assistência técnica autorizada", fonte: LISTA_EVOXX }]);
  });

  it("o telefone fixo desativado não volta pela fonte única", () => {
    const e = empresaDasConfiguracoes(SETTING_DEFAULTS);
    expect(JSON.stringify(e)).not.toContain("3715");
  });

  it("campo vazio ou inválido é omitido, não preenchido", () => {
    const e = empresaDasConfiguracoes(
      comAjustes({ empresa_desde: "há muito tempo", email: "sem-arroba", horario: "", endereco_logradouro: "", facebook: "facebook" }),
    );
    expect(e.desde).toBeUndefined();
    expect(e.email).toBeUndefined();
    expect(e.horario).toBeUndefined();
    expect(e.horarioEstruturado).toBeUndefined();
    expect(e.endereco).toBeUndefined();
    expect(e.redes).toEqual([]);
  });

  it("WhatsApp inválido ou repetido sai da lista de atendentes", () => {
    const e = empresaDasConfiguracoes(comAjustes({ whatsapp_alternativo: "(11) 96341-7994" }));
    expect(e.atendentes.map((a) => a.nome)).toEqual(["Jeferson"]);
    expect(empresaDasConfiguracoes(comAjustes({ whatsapp: "123", whatsapp_alternativo: "" })).atendentes).toEqual([]);
  });

  it("a área declarada no painel vence a cidade do endereço", () => {
    expect(empresaDasConfiguracoes(comAjustes({ area_atendimento: "Zona Oeste de São Paulo" })).area).toBe(
      "Zona Oeste de São Paulo",
    );
  });

  it("credencial sem fonte https do fabricante não é publicada", () => {
    const e = empresaDasConfiguracoes(SETTING_DEFAULTS, [
      { marca: "Marca X", categoria: "assistencia-autorizada", fonte: "http://exemplo.com" },
      { marca: "Marca Y", categoria: "marca-atendida" },
    ]);
    expect(e.credenciais).toEqual([]);
  });
});

describe("lerHorario", () => {
  it("lê segunda a sexta e segunda a sábado", () => {
    expect(lerHorario("Segunda a sábado, das 8h às 12h")).toEqual({
      dias: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      abre: "08:00",
      fecha: "12:00",
    });
  });

  it("texto ambíguo ou incoerente sai do dado estruturado", () => {
    expect(lerHorario("Seg-Sex comercial")).toBeUndefined();
    expect(lerHorario("Segunda a sexta, das 18h às 8h")).toBeUndefined();
    expect(lerHorario("Todos os dias, das 8h às 18h")).toBeUndefined();
    expect(lerHorario(undefined)).toBeUndefined();
  });
});

describe("auxiliares", () => {
  it("numeroInternacional", () => {
    expect(numeroInternacional("(11) 96341-7994")).toBe("5511963417994");
    expect(numeroInternacional("+55 11 96341-7994")).toBe("5511963417994");
    expect(numeroInternacional("1234")).toBe("");
  });

  it("nomesDosAtendentes", () => {
    const e = empresaDasConfiguracoes(SETTING_DEFAULTS);
    expect(nomesDosAtendentes(e)).toBe("Jeferson ou Jackson");
    expect(nomesDosAtendentes({ atendentes: [e.atendentes[0]] })).toBe("Jeferson");
    expect(nomesDosAtendentes({ atendentes: [] })).toBe("a equipe da JB");
  });
});

describe("entidadeDaEmpresa", () => {
  const origem = "https://www.jbsolucoesodontologicas.com.br";

  it("LocalBusiness com id estável, sem campo vazio", () => {
    const entidade = entidadeDaEmpresa(empresaDasConfiguracoes(SETTING_DEFAULTS), origem);
    expect(entidade["@type"]).toBe("LocalBusiness");
    expect(entidade["@id"]).toBe(idDaEmpresa(origem));
    expect(idDaEmpresa(`${origem}/`)).toBe(`${origem}/#jb`);
    expect(entidade.telephone).toBe("+5511963417994");
    expect(entidade.foundingDate).toBe("2011");
    for (const [campo, valor] of Object.entries(entidade)) {
      expect(valor, campo).not.toBeUndefined();
      expect(valor, campo).not.toBe("");
    }
  });

  it("não inventa nota, avaliação, preço, coordenada nem tipo de clínica", () => {
    const texto = JSON.stringify(entidadeDaEmpresa(empresaDasConfiguracoes(SETTING_DEFAULTS), origem));
    for (const proibido of ["aggregateRating", "review", "priceRange", "Dentist", "geo", "latitude"]) {
      expect(texto).not.toContain(proibido);
    }
  });

  it("sem endereço e sem horário, as chaves somem", () => {
    const entidade = entidadeDaEmpresa(
      empresaDasConfiguracoes(comAjustes({ endereco_logradouro: "", horario: "" })),
      origem,
    );
    expect(entidade).not.toHaveProperty("address");
    expect(entidade).not.toHaveProperty("openingHoursSpecification");
  });
});
