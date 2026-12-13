import { describe, expect, it } from "vitest";

import equipment from "@/components/titan/equipment.json";
import { paginaDoSite, paginasPublicas } from "@/components/titan/render.mjs";
import biblioteca from "@/conteudo/perguntas-editoriais.json";
import { empresaDasConfiguracoes } from "@/lib/empresa-publica";
import {
  classificar,
  impedimentos,
  importar,
  lerFonteMarkdown,
  publicadas,
  ROTAS_FIXAS,
  rotasQuePublicamPerguntas,
  type ItemDaFonte,
  type PerguntaEditorial,
} from "@/lib/perguntas-editoriais";
import { SETTING_DEFAULTS } from "@/lib/settings";

/* ============================================================================
   Biblioteca editorial de 270 perguntas

   - inventário completo e estável (Q001–Q250, FAQ01–FAQ20);
   - importação idempotente, que nunca sobrescreve item aprovado;
   - nenhum rascunho chega ao HTML público; publicar exige revisor, data real,
     fonte (se técnico) e zero bloqueio;
   - o que for publicado aparece na rota certa, com âncora estável.
   ============================================================================ */

const lista = biblioteca as PerguntaEditorial[];
const equipamentos = new Set(equipment.map((e) => e.slug));
const rotasDoSite = new Set<string>([...ROTAS_FIXAS, ...equipment.map((e) => `/${e.slug}`)]);
const rotasPublicaveis = rotasQuePublicamPerguntas(rotasDoSite);
const empresa = empresaDasConfiguracoes(SETTING_DEFAULTS);
const doItem = (p: PerguntaEditorial): ItemDaFonte => ({
  idEstavel: p.idEstavel,
  grupo: p.grupo,
  cluster: p.cluster,
  question: p.question,
  answerDraft: p.answerDraft,
  primaryRoute: p.idEstavel === "Q021" ? "/marcas-atendidas" : p.primaryRoute,
  intent: p.intent,
});

describe("inventário", () => {
  it("250 perguntas e 20 FAQs, IDs únicos e em sequência", () => {
    const esperados = [
      ...Array.from({ length: 250 }, (_, i) => `Q${String(i + 1).padStart(3, "0")}`),
      ...Array.from({ length: 20 }, (_, i) => `FAQ${String(i + 1).padStart(2, "0")}`),
    ];
    expect(lista.map((p) => p.idEstavel)).toEqual(esperados);
  });

  it("nenhuma resposta vazia; todo item tem grupo, cluster, intenção, rota e âncora", () => {
    for (const p of lista) {
      expect(p.question.trim(), p.idEstavel).not.toBe("");
      expect(p.answerDraft.trim().length, p.idEstavel).toBeGreaterThan(80);
      expect(p.grupo && p.cluster && p.intent && p.primaryRoute.startsWith("/"), p.idEstavel).toBeTruthy();
      expect(p.anchorSlug, p.idEstavel).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    expect(new Set(lista.map((p) => p.grupo)).size).toBe(26);
    expect(new Set(lista.map((p) => `${p.primaryRoute}#${p.anchorSlug}`)).size).toBe(lista.length);
  });

  it("os 17 grupos de equipamento apontam para a ficha do equipamento", () => {
    for (const e of equipment) {
      const doEquipamento = lista.filter((p) => p.relatedEquipment === e.slug);
      expect(doEquipamento, e.slug).toHaveLength(10);
      expect(doEquipamento.every((p) => p.primaryRoute === `/${e.slug}`)).toBe(true);
    }
  });

  it("nada foi publicado nem aprovado pela importação", () => {
    expect(lista.filter((p) => p.status === "published" || p.status === "approved")).toEqual([]);
    expect(lista.every((p) => p.reviewerId === null && p.reviewedAt === null && p.approvedAnswer === null)).toBe(true);
  });

  it("todo item está em ordem com o próprio status", () => {
    for (const p of lista) expect(impedimentos(p, rotasPublicaveis), p.idEstavel).toEqual([]);
  });

  it("afirmações sem confirmação ficam bloqueadas com o motivo", () => {
    const porId = new Map(lista.map((p) => [p.idEstavel, p]));
    expect(porId.get("Q011")?.status).toBe("needs_business_validation");
    expect(porId.get("Q011")?.publicationBlockers.join(" ")).toMatch(/Cobertura regional/);
    expect(porId.get("Q022")?.publicationBlockers.join(" ")).toMatch(/Airmed/);
    expect(porId.get("Q021")?.primaryRoute).toBe("/assistencia-autorizada-evoxx");
    for (const p of lista.filter((x) => x.primaryRoute === "/central-tecnica")) {
      expect(p.publicationBlockers.join(" "), p.idEstavel).toMatch(/Central Técnica/);
    }
    for (const p of lista.filter((x) => ["/regioes", "/marcas-atendidas", "/manutencao-preventiva"].includes(x.primaryRoute))) {
      expect(p.publicationBlockers.join(" "), p.idEstavel).toMatch(/ainda não existe/);
    }
    expect(lista.filter((p) => p.relatedEquipment === "raio-x").every((p) => p.riskLevel === "alto")).toBe(true);
  });
});

describe("leitura da fonte", () => {
  const fonte = [
    "# Título",
    "Instrução interna que não é pergunta.",
    "### Grupo 09 — Autoclaves odontológicas",
    "**Destino editorial principal:** `/autoclave` (ou guia correlato validado).  ",
    "**Intenção:** Sintomas e segurança.",
    "#### Q081 — Minha autoclave não pressuriza?",
    "",
    "Primeiro parágrafo da resposta",
    "que continua aqui.",
    "",
    "Segundo parágrafo.",
    "---",
    "## 6. FAQ comercial adicional — 20 perguntas e respostas",
    "#### FAQ01 — Qual é o site oficial?",
    "O site é o oficial.",
    "## 7. Implementação",
    "Texto que não pertence a nenhuma pergunta.",
  ].join("\n");

  it("extrai grupo, destino, intenção, pergunta e parágrafos", () => {
    expect(lerFonteMarkdown(fonte)).toEqual([
      {
        idEstavel: "Q081",
        grupo: "09",
        cluster: "09 — Autoclaves odontológicas",
        question: "Minha autoclave não pressuriza?",
        answerDraft: "Primeiro parágrafo da resposta que continua aqui.\n\nSegundo parágrafo.",
        primaryRoute: "/autoclave",
        intent: "Sintomas e segurança",
      },
      {
        idEstavel: "FAQ01",
        grupo: "FAQ",
        cluster: "FAQ — Relacionamento, contratação, logística e pós-serviço",
        question: "Qual é o site oficial?",
        answerDraft: "O site é o oficial.",
        primaryRoute: "/perguntas-frequentes",
        intent: "Relacionamento e contratação",
      },
    ]);
  });
});

describe("importação", () => {
  const fonte = lista.map(doItem);

  it("é idempotente: a mesma fonte não muda nada", () => {
    const { lista: depois, relatorio } = importar(lista, fonte, rotasDoSite, equipamentos);
    expect(depois).toEqual(lista);
    expect(relatorio.novos).toEqual([]);
    expect(relatorio.atualizados).toEqual([]);
    expect(relatorio.inalterados).toHaveLength(270);
  });

  it("não sobrescreve item aprovado; atualiza rascunho e sobe a revisão", () => {
    const aprovado: PerguntaEditorial = {
      ...lista[0],
      status: "approved",
      approvedAnswer: "Resposta aprovada.",
      reviewerId: "Revisora",
      reviewedAt: "2026-12-10",
    };
    const existentes = [aprovado, ...lista.slice(1)];
    const alterada = fonte.map((item, i) => (i < 3 ? { ...item, answerDraft: `${item.answerDraft} Texto novo.` } : item));
    const { lista: depois, relatorio } = importar(existentes, alterada, rotasDoSite, equipamentos);
    expect(relatorio.conflitos).toEqual([lista[0].idEstavel]);
    expect(depois[0]).toEqual(aprovado);
    expect(relatorio.atualizados).toEqual([lista[1].idEstavel, lista[2].idEstavel]);
    expect(depois[1].revision).toBe(2);
    expect(depois[1].answerDraft.endsWith("Texto novo.")).toBe(true);
  });

  it("ID repetido na fonte é erro, não duplicata", () => {
    expect(() => importar([], [fonte[0], fonte[0]], rotasDoSite, equipamentos)).toThrow(/repetido/);
  });

  it("classifica pelo que a minuta afirma", () => {
    const base = { idEstavel: "Q999", grupo: "01", cluster: "", question: "Pergunta", intent: "", primaryRoute: "/" };
    expect(classificar({ ...base, answerDraft: "Atendemos em Osasco." }, rotasDoSite, equipamentos).status).toBe("needs_business_validation");
    const tecnico = classificar({ ...base, grupo: "09", primaryRoute: "/autoclave", answerDraft: "Perda de pressão no ciclo." }, rotasDoSite, equipamentos);
    expect(tecnico).toMatchObject({ status: "needs_technical_review", riskLevel: "alto", relatedEquipment: "autoclave" });
    expect(classificar({ ...base, answerDraft: "Resposta genérica e útil." }, rotasDoSite, equipamentos).status).toBe("draft");
  });
});

describe("portões de publicação", () => {
  const agora = new Date("2026-12-13T12:00:00Z");
  const base: PerguntaEditorial = { ...lista.find((p) => p.idEstavel === "Q003")!, status: "approved" };
  const aprovado: PerguntaEditorial = { ...base, approvedAnswer: "Resposta revisada.", reviewerId: "Revisor Real", reviewedAt: "2026-12-12" };

  it("aprovado exige resposta, revisor, data real e zero bloqueio", () => {
    expect(impedimentos(aprovado, rotasPublicaveis, agora)).toEqual([]);
    expect(impedimentos({ ...aprovado, reviewerId: null }, rotasPublicaveis, agora).join()).toMatch(/revisor/);
    expect(impedimentos({ ...aprovado, reviewedAt: "2027-01-01" }, rotasPublicaveis, agora).join()).toMatch(/futuro/);
    expect(impedimentos({ ...aprovado, publicationBlockers: ["x"] }, rotasPublicaveis, agora).join()).toMatch(/Bloqueios/);
    expect(impedimentos({ ...aprovado, approvedAnswer: "Conforme o arquivo institucional do projeto." }, rotasPublicaveis, agora).join()).toMatch(/marcador interno/);
  });

  it("conteúdo técnico exige fonte; publicação exige rota que publica perguntas", () => {
    const tecnico = { ...aprovado, riskLevel: "alto" as const, sourceRefs: [] };
    expect(impedimentos(tecnico, rotasPublicaveis, agora).join()).toMatch(/fonte/);
    const publicado = { ...aprovado, status: "published" as const, publishedAt: "2026-12-13" };
    expect(impedimentos(publicado, rotasPublicaveis, agora)).toEqual([]);
    expect(impedimentos({ ...publicado, primaryRoute: "/regioes" }, rotasPublicaveis, agora).join()).toMatch(/não publica/);
  });

  it("só item publicado e válido sai para o site", () => {
    const publicado = { ...aprovado, status: "published" as const, publishedAt: "2026-12-13" };
    const semRevisor = { ...publicado, idEstavel: "Q004", reviewerId: null };
    expect(publicadas([publicado, semRevisor, base], rotasPublicaveis, agora).map((p) => p.id)).toEqual(["Q003"]);
  });
});

describe("site público", () => {
  const extras = { central: false, cases: false };

  it("as rotas fixas do importador batem com o renderizador", () => {
    const naoEquipamento = paginasPublicas().filter((p) => p.kind !== "equipamento").map((p) => `/${p.slug}`);
    expect([...ROTAS_FIXAS].sort()).toEqual(naoEquipamento.sort());
  });

  it("nenhum rascunho da biblioteca aparece no HTML de página nenhuma", () => {
    const corpos = paginasPublicas().map((p) => paginaDoSite(p.slug, empresa, extras)!.body).join("\n");
    for (const p of lista) expect(corpos.includes(p.answerDraft.slice(0, 70)), p.idEstavel).toBe(false);
    expect(paginaDoSite("perguntas-frequentes", empresa, extras)).toBeNull();
  });

  it("item publicado aparece na rota certa, com âncora; FAQ publicada cria a página de FAQ", () => {
    const perguntas = [
      { id: "Q081", rota: "/autoclave", ancora: "autoclave-teste", pergunta: "Pergunta técnica revisada?", resposta: "Resposta revisada.\n\nSegundo parágrafo." },
      { id: "FAQ01", rota: "/perguntas-frequentes", ancora: "site-oficial", pergunta: "Qual é o site oficial?", resposta: "Este site." },
    ];
    const autoclave = paginaDoSite("autoclave", empresa, { ...extras, perguntas })!;
    expect(autoclave.body).toContain('<article id="autoclave-teste"><h3>Pergunta técnica revisada?</h3><p>Resposta revisada.</p><p>Segundo parágrafo.</p></article>');
    expect(paginaDoSite("compressor", empresa, { ...extras, perguntas })!.body).not.toContain("Pergunta técnica revisada?");

    const faq = paginaDoSite("perguntas-frequentes", empresa, { ...extras, perguntas })!;
    expect(faq.body.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(faq.body).toContain("Qual é o site oficial?");
    const grafo = faq.schema["@graph"] as { "@type": string }[];
    expect(grafo.map((n) => n["@type"])).toContain("FAQPage");
    /* A biblioteca técnica não vira FAQPage: a ficha mantém só a FAQ visível dela. */
    const faqDaFicha = (autoclave.schema["@graph"] as { "@type": string; mainEntity?: { name: string }[] }[]).find((n) => n["@type"] === "FAQPage");
    expect(faqDaFicha?.mainEntity?.some((q) => q.name === "Pergunta técnica revisada?")).toBe(false);
  });
});
