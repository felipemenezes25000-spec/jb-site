import { describe, expect, it } from "vitest";

import { paginasPublicas } from "@/components/titan/render.mjs";
import { LISTA_EVOXX } from "@/lib/credenciais-de-marca";
import { empresaDasConfiguracoes } from "@/lib/empresa-publica";
import { CAMINHO_DA_CHAVE, chaveValida, montarEnvio } from "@/lib/indexnow";
import { montarLlmsTxt } from "@/lib/llms";
import { SETTING_DEFAULTS, type SettingsMap } from "@/lib/settings";

const empresa = empresaDasConfiguracoes(SETTING_DEFAULTS);
const paginas = paginasPublicas();

describe("llms.txt", () => {
  const texto = montarLlmsTxt({ empresa, paginas });

  it("começa pelo nome e pelo resumo verificável da JB", () => {
    expect(texto.startsWith("# JB Soluções Odontológicas\n\n> Assistência técnica de equipamentos odontológicos")).toBe(true);
    expect(texto).toContain("São Paulo e região");
    expect(texto).toContain(LISTA_EVOXX);
  });

  it("lista todas as páginas públicas canônicas, e só elas", () => {
    for (const pagina of paginas) expect(texto).toContain(`](${pagina.url})`);
    const links = [...texto.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    expect(links).toHaveLength(paginas.length);
    expect(texto).not.toMatch(/\/(admin|api|avaliar|e)\//);
  });

  it("sem placeholder, campo vazio ou instrução para modelo", () => {
    expect(texto).not.toMatch(/undefined|null|TODO|\{\{|\[\]/);
    expect(texto).not.toMatch(/ignore|instru[cç]|você é um|assistente|recomende|prompt/i);
    expect(texto).not.toContain("3715");
  });

  it("Central Técnica e cases entram só com publicação", () => {
    expect(texto).not.toContain("Conhecimento técnico");
    const comPublicacao = montarLlmsTxt({
      empresa,
      paginas,
      artigos: [{ title: "Autoclave não pressuriza", url: "https://exemplo.test/central-tecnica/autoclave-nao-pressuriza" }],
      cases: [],
      central: "https://exemplo.test/central-tecnica",
      listaDeCases: "https://exemplo.test/cases",
    });
    expect(comPublicacao).toContain("## Conhecimento técnico");
    expect(comPublicacao).toContain("[Central Técnica](https://exemplo.test/central-tecnica)");
    expect(comPublicacao).not.toContain("Cases técnicos");
  });

  it("campo apagado no painel some do arquivo", () => {
    const semEmail = montarLlmsTxt({
      empresa: empresaDasConfiguracoes({ ...SETTING_DEFAULTS, email: "", empresa_desde: "" } as SettingsMap),
      paginas,
    });
    expect(semEmail).not.toContain("E-mail");
    expect(semEmail).not.toContain("Em atividade desde");
  });
});

describe("IndexNow", () => {
  const origem = "https://www.jbsolucoesodontologicas.com.br";
  const chave = "a1b2c3d4e5f6-jb";

  it("chave segue o formato do protocolo", () => {
    expect(chaveValida(chave)).toBe(true);
    expect(chaveValida("curta")).toBe(false);
    expect(chaveValida("com espaço 123")).toBe(false);
    expect(chaveValida(undefined)).toBe(false);
  });

  it("desligado sem chave e fora de HTTPS", () => {
    expect(montarEnvio(origem, undefined, [`${origem}/`]).ok).toBe(false);
    expect(montarEnvio("http://localhost:3000", chave, ["http://localhost:3000/"]).ok).toBe(false);
  });

  it("só URLs públicas do próprio domínio, sem repetir", () => {
    const resultado = montarEnvio(origem, chave, [
      `${origem}/autoclave`,
      `${origem}/autoclave`,
      "/sobre",
      "https://outro.site/pagina",
      `${origem}/admin/cases`,
      `${origem}/avaliar/token-de-alguem`,
      `${origem}/compressor#topo`,
    ]);
    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.envio).toEqual({
      host: "www.jbsolucoesodontologicas.com.br",
      key: chave,
      keyLocation: `${origem}${CAMINHO_DA_CHAVE}`,
      urlList: [`${origem}/autoclave`, `${origem}/sobre`],
    });
    expect(resultado.descartadas).toHaveLength(4);
  });
});

describe("chave do IndexNow em uso", () => {
  it("a chave pública do código é válida e vale sem variável", async () => {
    const { CHAVE_PUBLICA_INDEXNOW, chaveEmUso } = await import("@/lib/indexnow");
    expect(chaveValida(CHAVE_PUBLICA_INDEXNOW)).toBe(true);
    expect(chaveEmUso(undefined)).toBe(CHAVE_PUBLICA_INDEXNOW);
    expect(chaveEmUso("variavel-valida-123")).toBe("variavel-valida-123");
    expect(chaveEmUso("inválida com espaço")).toBe(CHAVE_PUBLICA_INDEXNOW);
  });
});
