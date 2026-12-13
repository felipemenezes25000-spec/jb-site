import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import conteudo from "@/components/titan/conteudo-equipamentos.json";
import equipment from "@/components/titan/equipment.json";
import { dadosPagina, paginaDoSite, paginasPublicas } from "@/components/titan/render.mjs";
import { empresaDasConfiguracoes, idDaEmpresa } from "@/lib/empresa-publica";
import { SITE_URL } from "@/lib/seo";
import { SETTING_DEFAULTS, type SettingsMap } from "@/lib/settings";

/* ============================================================================
   SEO técnico do site público (renderizador Titan)

   Cada página indexável precisa entregar no HTML do servidor: um H1, título e
   descrição próprios, links reais, e um JSON-LD coerente — uma JB só, com o
   mesmo `@id` em todas as páginas, URLs absolutas da origem configurada e
   perguntas que existem de verdade na tela. Nenhum dado inventado.
   ============================================================================ */

type No = Record<string, unknown>;

const paginas = paginasPublicas();
const empresa = empresaDasConfiguracoes(SETTING_DEFAULTS);
const montar = (slug: string, extras = { central: false, cases: false }, e = empresa) => {
  const pagina = paginaDoSite(slug, e, extras);
  if (!pagina) throw new Error(`sem página ${slug}`);
  return pagina;
};
const grafo = (slug: string) => montar(slug).schema["@graph"] as No[];
const textoVisivel = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");

function strings(valor: unknown, saida: string[] = []): string[] {
  if (typeof valor === "string") saida.push(valor);
  else if (Array.isArray(valor)) valor.forEach((v) => strings(v, saida));
  else if (valor && typeof valor === "object") Object.values(valor).forEach((v) => strings(v, saida));
  return saida;
}

describe("inventário de rotas", () => {
  it("home, 17 equipamentos, páginas institucionais e legais", () => {
    const porTipo = (tipo: string) => paginas.filter((p) => p.kind === tipo).map((p) => p.slug);
    expect(porTipo("home")).toEqual([""]);
    expect(porTipo("equipamento")).toEqual(equipment.map((e) => e.slug));
    expect(porTipo("institucional")).toEqual([
      "sobre",
      "contato",
      "orcamento",
      "infraestrutura-odontologica",
      "assistencia-autorizada-evoxx",
    ]);
    expect(porTipo("legal")).toEqual(["privacidade", "termos"]);
  });

  it("toda página do renderizador tem a pasta de rota", () => {
    for (const { slug } of paginas) {
      const arquivo = join(process.cwd(), "src", "app", "(site)", slug, "page.tsx");
      expect(existsSync(arquivo), arquivo).toBe(true);
    }
  });
});

describe("metadados", () => {
  it("títulos e descrições únicos, no tamanho de um resultado de busca", () => {
    const titulos = paginas.map((p) => p.title);
    const descricoes = paginas.map((p) => p.desc);
    expect(new Set(titulos).size).toBe(titulos.length);
    expect(new Set(descricoes).size).toBe(descricoes.length);
    for (const p of paginas) {
      expect(p.title.length, p.title).toBeLessThanOrEqual(68);
      expect(p.desc.length, p.desc).toBeGreaterThanOrEqual(100);
      expect(p.desc.length, p.desc).toBeLessThanOrEqual(170);
    }
  });

  it("título de equipamento traz o equipamento e a cidade", () => {
    /* O anúncio e a busca usam o nome do equipamento: título e descrição
       precisam repeti-lo inteiro (o E2E de cada ficha confere o mesmo). */
    for (const e of equipment) {
      const { title, desc } = dadosPagina(e.slug);
      expect(title, e.slug).toMatch(new RegExp(e.name, "i"));
      expect(desc, e.slug).toMatch(new RegExp(e.name, "i"));
      expect(desc.length, e.slug).toBeLessThanOrEqual(160);
      expect(title).toContain("São Paulo");
    }
  });

  it("canonical absoluto na origem configurada", () => {
    for (const p of paginas) expect(p.url).toBe(`${SITE_URL}/${p.slug}`);
  });
});

describe("HTML do servidor", () => {
  it("um H1 por página, com o assunto da página", () => {
    for (const { slug } of paginas) {
      const { body } = montar(slug);
      expect(body.match(/<h1[\s>]/g)?.length, slug || "home").toBe(1);
    }
    expect(textoVisivel(montar("").body)).toMatch(/Assistência técnica odontológica em São Paulo\s*Seu consultório/);
    for (const e of equipment) expect(montar(e.slug).body).toContain(`<h1>${e.name}</h1>`);
  });

  it("nenhum marcador, valor vazio ou placeholder no HTML público", () => {
    for (const { slug } of paginas) {
      const { body } = montar(slug);
      expect(body, slug).not.toMatch(/\bundefined\b|\bnull\b|\bNaN\b|lorem ipsum|\[object Object\]|\{\{/i);
      // Maiúsculo de propósito: "o tempo todo" é português, "TODO" é pendência.
      expect(body, slug).not.toMatch(/\bTODO\b|\bFIXME\b|\bXXX\b/);
    }
  });

  it("links internos levam a rotas que existem", () => {
    const rotas = new Set(paginas.map((p) => `/${p.slug}`));
    for (const extras of [
      { central: false, cases: false },
      { central: true, cases: true },
    ]) {
      if (extras.central) rotas.add("/central-tecnica");
      if (extras.cases) rotas.add("/cases");
      for (const { slug } of paginas) {
        const { body } = montar(slug, extras);
        const hrefs = [...body.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
        for (const href of hrefs) {
          if (href.startsWith("/assets/") || href.startsWith("/media/")) continue;
          expect(rotas.has(href), `${slug || "home"} → ${href}`).toBe(true);
        }
      }
    }
  });

  it("Central Técnica e cases só aparecem no rodapé quando têm publicação", () => {
    expect(montar("").body).not.toContain('href="/central-tecnica"');
    expect(montar("").body).not.toContain('href="/cases"');
    const comPublicacao = montar("", { central: true, cases: true }).body;
    expect(comPublicacao).toContain('href="/central-tecnica"');
    expect(comPublicacao).toContain('href="/cases"');
  });

  it("toda página leva aos dois WhatsApps", () => {
    for (const { slug } of paginas) {
      const { body } = montar(slug);
      expect(body, slug).toContain("https://wa.me/5511963417994");
      expect(body, slug).toContain("https://wa.me/5511986038421");
    }
  });
});

describe("JSON-LD", () => {
  it("uma JB só, com o mesmo @id, em todas as páginas", () => {
    const id = idDaEmpresa(SITE_URL);
    for (const { slug } of paginas) {
      const nos = grafo(slug);
      const empresas = nos.filter((n) => n["@type"] === "LocalBusiness");
      expect(empresas, slug).toHaveLength(1);
      expect(empresas[0]["@id"]).toBe(id);
      const site = nos.find((n) => n["@type"] === "WebSite") as No;
      expect((site.publisher as No)["@id"]).toBe(id);
      const ids = nos.map((n) => n["@id"]).filter(Boolean);
      expect(new Set(ids).size, slug).toBe(ids.length);
    }
  });

  it("toda URL do grafo é absoluta e da própria origem (ou perfil oficial)", () => {
    const externos = [...empresa.redes];
    for (const { slug } of paginas) {
      for (const valor of strings(montar(slug).schema)) {
        if (!/^https?:\/\//.test(valor) || valor === "https://schema.org") continue;
        const permitido = valor.startsWith(SITE_URL) || externos.includes(valor);
        expect(permitido, `${slug}: ${valor}`).toBe(true);
      }
    }
  });

  it("serializa sem campo vazio", () => {
    for (const { slug } of paginas) {
      const texto = JSON.stringify(montar(slug).schema);
      expect(texto, slug).not.toMatch(/:""|:null|undefined/);
    }
  });

  it("FAQPage repete perguntas e respostas que estão na tela", () => {
    for (const { slug } of paginas) {
      const faq = grafo(slug).find((n) => n["@type"] === "FAQPage");
      if (!faq) continue;
      const visivel = textoVisivel(montar(slug).body);
      for (const pergunta of faq.mainEntity as No[]) {
        expect(visivel, `${slug}: ${pergunta.name}`).toContain(pergunta.name as string);
        expect(visivel, `${slug}: resposta`).toContain((pergunta.acceptedAnswer as No).text as string);
      }
    }
  });

  it("trilha numerada que termina na própria página", () => {
    for (const { slug, url } of paginas) {
      if (!slug) continue;
      const trilha = grafo(slug).find((n) => n["@type"] === "BreadcrumbList") as No;
      const itens = trilha.itemListElement as No[];
      expect(itens.map((i) => i.position)).toEqual(itens.map((_, n) => n + 1));
      expect(itens.at(-1)?.item).toBe(url);
      expect(itens[0].item).toBe(`${SITE_URL}/`);
    }
  });

  it("cada ficha de equipamento descreve o serviço da JB", () => {
    for (const e of equipment) {
      const url = `${SITE_URL}/${e.slug}`;
      const servico = grafo(e.slug).find((n) => n["@type"] === "Service") as No;
      expect(servico["@id"]).toBe(`${url}#servico`);
      expect((servico.provider as No)["@id"]).toBe(idDaEmpresa(SITE_URL));
      const pagina = grafo(e.slug).find((n) => n["@id"] === `${url}#pagina`) as No;
      expect((pagina.about as No)["@id"]).toBe(`${url}#servico`);
    }
  });

  it("nada de nota, avaliação, preço ou tipo de clínica em página nenhuma", () => {
    for (const { slug } of paginas) {
      const texto = JSON.stringify(montar(slug).schema);
      for (const proibido of ["AggregateRating", "Review", '"price"', "priceRange", '"Dentist"']) {
        expect(texto, `${slug}: ${proibido}`).not.toContain(proibido);
      }
    }
  });
});

describe("identidade vinda do painel", () => {
  const editada = empresaDasConfiguracoes({
    ...SETTING_DEFAULTS,
    whatsapp: "(11) 90000-1111",
    whatsapp_nome: "Marina",
    horario: "Segunda a sábado, das 7h às 17h",
    empresa_desde: "",
    email: "",
  } as SettingsMap);

  it("WhatsApp, nome e horário editados chegam ao HTML e ao JSON-LD", () => {
    const pagina = montar("autoclave", { central: false, cases: false }, editada);
    expect(pagina.body).toContain("https://wa.me/5511900001111");
    expect(pagina.body).not.toContain("5511963417994");
    expect(pagina.body).toContain("Marina");
    expect(pagina.body).toContain("Segunda a sábado, das 7h às 17h");
    const jb = (pagina.schema["@graph"] as No[]).find((n) => n["@type"] === "LocalBusiness") as No;
    expect(jb.telephone).toBe("+5511900001111");
    expect((jb.openingHoursSpecification as No).closes).toBe("17:00");
  });

  it("campo apagado no painel some, sem deixar rastro", () => {
    const home = montar("", { central: false, cases: false }, editada);
    expect(home.body).not.toMatch(/Desde \d{4}/);
    expect(home.body).not.toContain("mailto:");
    const jb = (home.schema["@graph"] as No[]).find((n) => n["@type"] === "LocalBusiness") as No;
    expect(jb).not.toHaveProperty("foundingDate");
    expect(jb).not.toHaveProperty("email");
  });

  it("sem credencial verificável, a página EVOXX não existe e não é linkada", () => {
    const semEvoxx = { ...empresa, credenciais: [] };
    expect(paginaDoSite("assistencia-autorizada-evoxx", semEvoxx, { central: false, cases: false })).toBeNull();
    const home = montar("", { central: false, cases: false }, semEvoxx).body;
    expect(home).not.toContain("/assistencia-autorizada-evoxx");
    expect(home).not.toContain("Autorizada EVOXX");
  });
});

describe("texto editorial das fichas", () => {
  const textos = Object.entries(conteudo).filter(([chave]) => !chave.startsWith("_")) as [
    string,
    { keyword: string; description: string; answer: string; safety: string },
  ][];

  it("cobre os 17 equipamentos, com resposta e segurança próprias", () => {
    expect(textos.map(([slug]) => slug).sort()).toEqual(equipment.map((e) => e.slug).sort());
    const respostas = textos.map(([, t]) => t.answer);
    const seguranca = textos.map(([, t]) => t.safety);
    expect(new Set(respostas).size).toBe(respostas.length);
    expect(new Set(seguranca).size).toBe(seguranca.length);
  });

  it("não promete preço, prazo, garantia nem ensina reparo", () => {
    for (const [slug, t] of textos) {
      const tudo = `${t.description} ${t.answer} ${t.safety}`;
      expect(tudo, slug).not.toMatch(/R\$|\d+\s*(dias|horas|h\b)|24h|em até|garantia de|grátis|gratuit|passo a passo|como consertar|como trocar/i);
      expect(tudo, slug).not.toMatch(/autorizada (?!EVOXX)/i);
    }
  });

  it("a resposta direta e os sinais aparecem no HTML da ficha", () => {
    for (const e of equipment) {
      const visivel = textoVisivel(montar(e.slug).body);
      expect(visivel).toContain((conteudo as unknown as Record<string, { answer: string }>)[e.slug].answer);
      expect(visivel).toContain("Sinais que pedem avaliação");
      expect(visivel).toContain("Quando interromper o uso");
    }
  });
});
