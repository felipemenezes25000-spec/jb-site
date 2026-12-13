import { createHash } from "node:crypto";

/* ============================================================================
   Biblioteca editorial de perguntas e respostas (Q001–Q250 + FAQ01–FAQ20)

   As 270 minutas vieram do dono (docs/seo/CONTENT-PLAN.md) e moram versionadas
   em `src/conteudo/perguntas-editoriais.json`, como o resto do conteúdo do
   site público. Nenhuma entra no ar por importação: o site só mostra item com
   status `published`, e chegar lá exige os portões abaixo.

   Estados: draft → needs_business_validation → needs_technical_review →
   approved → published (e archived). A importação classifica cada minuta
   pelo que ela afirma — cobertura regional, marca sem credencial, política
   comercial, assunto técnico — e registra o motivo de cada bloqueio.

   Este módulo é puro: sem banco, sem rede e sem `server-only`. O script de
   importação e o de revisão (`scripts/perguntas-*.ts`) e o renderizador leem
   daqui, e os testes cobrem as regras sem subir nada.
   ============================================================================ */

export const STATUS = [
  "draft",
  "needs_business_validation",
  "needs_technical_review",
  "approved",
  "published",
  "archived",
] as const;
export type StatusEditorial = (typeof STATUS)[number];

export type Risco = "baixo" | "medio" | "alto";

export type PerguntaEditorial = {
  idEstavel: string;
  grupo: string;
  cluster: string;
  question: string;
  answerDraft: string;
  approvedAnswer: string | null;
  primaryRoute: string;
  anchorSlug: string;
  intent: string;
  status: StatusEditorial;
  riskLevel: Risco;
  sourceRefs: string[];
  relatedEquipment: string | null;
  relatedArticle: string | null;
  authorId: string | null;
  reviewerId: string | null;
  reviewedAt: string | null;
  publishedAt: string | null;
  revision: number;
  publicationBlockers: string[];
  reviewNotes: string[];
  /** Hash do texto de origem (pergunta + minuta) para detectar mudança na reimportação. */
  sourceHash: string;
};

/* ------------------------------------------------------------- leitura */

const GRUPO = /^### Grupo (\d{2}) — (.+?)\s*$/;
const DESTINO = /^\*\*Destino editorial principal:\*\*\s*`([^`]+)`/;
const INTENCAO = /^\*\*Intenção:\*\*\s*(.+?)\.?\s*$/;
const ITEM = /^#### ((?:Q\d{3})|(?:FAQ\d{2})) — (.+?)\s*$/;
const FAQ_SECAO = /^## 6\. FAQ comercial adicional/;

export type ItemDaFonte = {
  idEstavel: string;
  grupo: string;
  cluster: string;
  question: string;
  answerDraft: string;
  primaryRoute: string;
  intent: string;
};

/** Extrai os itens do Markdown do dono. Ignora instruções e notas internas. */
export function lerFonteMarkdown(markdown: string): ItemDaFonte[] {
  const linhas = markdown.replace(/\r\n/g, "\n").split("\n");
  const itens: ItemDaFonte[] = [];
  let grupo = "";
  let cluster = "";
  let destino = "";
  let intencao = "";
  let atual: ItemDaFonte | null = null;
  let corpo: string[] = [];

  const fechar = () => {
    if (!atual) return;
    const paragrafos = corpo
      .join("\n")
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
      .filter(Boolean);
    atual.answerDraft = paragrafos.join("\n\n");
    itens.push(atual);
    atual = null;
    corpo = [];
  };

  for (const linha of linhas) {
    const g = GRUPO.exec(linha);
    if (g) {
      fechar();
      grupo = g[1];
      cluster = `${g[1]} — ${g[2]}`;
      destino = "";
      intencao = "";
      continue;
    }
    if (FAQ_SECAO.test(linha)) {
      fechar();
      grupo = "FAQ";
      cluster = "FAQ — Relacionamento, contratação, logística e pós-serviço";
      destino = "/perguntas-frequentes";
      intencao = "Relacionamento e contratação";
      continue;
    }
    const d = DESTINO.exec(linha);
    if (d) {
      destino = d[1].trim();
      continue;
    }
    const n = INTENCAO.exec(linha);
    if (n && !atual) {
      intencao = n[1].trim();
      continue;
    }
    const q = ITEM.exec(linha);
    if (q) {
      fechar();
      atual = { idEstavel: q[1], grupo, cluster, question: q[2], answerDraft: "", primaryRoute: destino, intent: intencao };
      continue;
    }
    if (/^#{1,3} |^---\s*$/.test(linha)) {
      fechar();
      continue;
    }
    if (atual) corpo.push(linha);
  }
  fechar();
  return itens;
}

/* ------------------------------------------------------- classificação */

export function slugDaPergunta(pergunta: string) {
  return pergunta
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function hashDaFonte(item: Pick<ItemDaFonte, "question" | "answerDraft">) {
  return createHash("sha256").update(`${item.question}\n${item.answerDraft}`, "utf8").digest("hex").slice(0, 16);
}

/** Fontes oficiais que sustentam afirmações recorrentes das minutas. */
export const FONTES_CONHECIDAS = {
  evoxx: "https://evoxx.com.br/assistencia/?estado=SP&cidade=9668",
  airmed: "https://airmedbrasil.com.br/assistencia-tecnica/",
} as const;

type Regra = { teste: RegExp; motivo: (achado: string) => string; negocio: boolean };

const REGRAS: Regra[] = [
  {
    teste: /\b(Zona (?:Oeste|Norte|Sul|Leste)|Centro de São Paulo|Osasco|Barueri|Alphaville|Carapicuíba|Santana de Parnaíba|Guarulhos|ABC|Grande SP|região metropolitana)\b/i,
    motivo: (a) => `Cobertura regional citada (${a}) sem lista de localidades confirmada pela JB.`,
    negocio: true,
  },
  {
    teste: /\bAirmed\b/,
    motivo: () =>
      "Airmed: a JB consta na página oficial de assistências do fabricante (verificada em 13/12/2026, ainda com o fixo desativado), mas a credencial não está em credenciais-de-marca.ts. Publicar só com o ok da JB.",
    negocio: true,
  },
  {
    teste: /\b(Cristófoli|Gnatus|Dabi Atlante|Saevo|Olsen|KaVo|Schuster|Stermax)\b/,
    motivo: (a) => `Marca citada (${a}) sem confirmação de atendimento ou de credencial.`,
    negocio: true,
  },
  {
    teste: /\b(coleta|retirad[ao]|transportadora|reserva|empréstimo|parcel\w*|pagamento|plantão|fins? de semana|feriados?|laudos?|contrato|SLA|mesmo dia)\b/i,
    motivo: (a) => `Política comercial citada (${a.toLowerCase()}) precisa de confirmação documental da JB.`,
    negocio: true,
  },
  {
    teste: /(arquivo institucional|material institucional|do projeto|na auditoria|nesta etapa|cadastro EVOXX com)/i,
    motivo: () => "A minuta cita fonte interna do projeto; reescrever para o leitor antes de publicar.",
    negocio: true,
  },
];

const GRUPOS_TECNICOS = new Set(["07", ...Array.from({ length: 17 }, (_, i) => String(i + 9).padStart(2, "0"))]);
const GRUPOS_ALTO_RISCO = new Set(["07", "09", "10", "18"]);
const ALTO_RISCO = /(pressão|pressuriz|radia|alta tensão|esteriliza|vapor|choque elétrico|intertravamento)/i;

export type Classificacao = Pick<
  PerguntaEditorial,
  "status" | "riskLevel" | "publicationBlockers" | "sourceRefs" | "relatedEquipment" | "primaryRoute"
>;

/**
 * Status inicial, risco e bloqueios de uma minuta.
 *
 * `rotasExistentes` são as rotas que o renderizador público serve. Destino
 * fora delas vira bloqueio: a pergunta não tem onde aparecer.
 */
export function classificar(item: ItemDaFonte, rotasExistentes: ReadonlySet<string>, equipamentos: ReadonlySet<string>): Classificacao {
  const texto = `${item.question} ${item.answerDraft}`;
  const bloqueios: string[] = [];
  let negocio = false;
  for (const regra of REGRAS) {
    const achado = regra.teste.exec(texto);
    if (!achado) continue;
    bloqueios.push(regra.motivo(achado[1] ?? achado[0]));
    if (regra.negocio) negocio = true;
  }

  /* A credencial EVOXX está confirmada e tem página própria. */
  const primaryRoute = item.idEstavel === "Q021" ? "/assistencia-autorizada-evoxx" : item.primaryRoute;

  if (primaryRoute === "/central-tecnica") {
    bloqueios.push("Destino é a Central Técnica: aprofundar como artigo assinado e revisado pelo fluxo de artigos, não como item solto.");
  } else if (primaryRoute !== "/perguntas-frequentes" && !rotasExistentes.has(primaryRoute)) {
    bloqueios.push(`A rota de destino ${primaryRoute} ainda não existe; criá-la depende de escopo confirmado.`);
  }

  const tecnico = GRUPOS_TECNICOS.has(item.grupo);
  const riskLevel: Risco =
    GRUPOS_ALTO_RISCO.has(item.grupo) || (tecnico && ALTO_RISCO.test(texto)) ? "alto" : tecnico ? "medio" : "baixo";

  const sourceRefs: string[] = [];
  if (/EVOXX/.test(texto)) sourceRefs.push(FONTES_CONHECIDAS.evoxx);
  if (/Airmed/.test(texto)) sourceRefs.push(FONTES_CONHECIDAS.airmed);

  const slug = primaryRoute.replace(/^\//, "");
  const relatedEquipment = equipamentos.has(slug) ? slug : null;

  const status: StatusEditorial = negocio ? "needs_business_validation" : tecnico ? "needs_technical_review" : "draft";
  return { status, riskLevel, publicationBlockers: bloqueios, sourceRefs, relatedEquipment, primaryRoute };
}

export function novaPergunta(item: ItemDaFonte, classificacao: Classificacao): PerguntaEditorial {
  return {
    idEstavel: item.idEstavel,
    grupo: item.grupo,
    cluster: item.cluster,
    question: item.question,
    answerDraft: item.answerDraft,
    approvedAnswer: null,
    primaryRoute: classificacao.primaryRoute,
    anchorSlug: slugDaPergunta(item.question),
    intent: item.intent,
    status: classificacao.status,
    riskLevel: classificacao.riskLevel,
    sourceRefs: classificacao.sourceRefs,
    relatedEquipment: classificacao.relatedEquipment,
    relatedArticle: null,
    authorId: null,
    reviewerId: null,
    reviewedAt: null,
    publishedAt: null,
    revision: 1,
    publicationBlockers: classificacao.publicationBlockers,
    reviewNotes: [],
    sourceHash: hashDaFonte(item),
  };
}

/* ------------------------------------------------------------ importação */

export type RelatorioDeImportacao = {
  novos: string[];
  atualizados: string[];
  inalterados: string[];
  /** Fonte mudou, mas o item já foi aprovado/publicado/arquivado: nada foi sobrescrito. */
  conflitos: string[];
  /** Existem na biblioteca e não vieram na fonte: preservados. */
  ausentesNaFonte: string[];
};

const ESTAVEIS: ReadonlySet<StatusEditorial> = new Set(["approved", "published", "archived"]);

/** Ordem natural: Q001…Q250, depois FAQ01…FAQ20. */
export function ordenar(lista: PerguntaEditorial[]) {
  const chave = (id: string) => (id.startsWith("FAQ") ? 1000 + Number(id.slice(3)) : Number(id.slice(1)));
  return [...lista].sort((a, b) => chave(a.idEstavel) - chave(b.idEstavel));
}

/**
 * Mescla a fonte com a biblioteca existente. Idempotente: rodar de novo com a
 * mesma fonte não muda nada. Nunca sobrescreve aprovação, publicação, revisão
 * nem o progresso manual de um item cujo texto de origem não mudou.
 */
export function importar(
  existentes: readonly PerguntaEditorial[],
  fonte: readonly ItemDaFonte[],
  rotasExistentes: ReadonlySet<string>,
  equipamentos: ReadonlySet<string>,
): { lista: PerguntaEditorial[]; relatorio: RelatorioDeImportacao } {
  const porId = new Map(existentes.map((p) => [p.idEstavel, p]));
  const relatorio: RelatorioDeImportacao = { novos: [], atualizados: [], inalterados: [], conflitos: [], ausentesNaFonte: [] };
  const vistos = new Set<string>();

  for (const item of fonte) {
    if (vistos.has(item.idEstavel)) throw new Error(`ID repetido na fonte: ${item.idEstavel}`);
    vistos.add(item.idEstavel);
    const atual = porId.get(item.idEstavel);
    const hash = hashDaFonte(item);
    if (!atual) {
      porId.set(item.idEstavel, novaPergunta(item, classificar(item, rotasExistentes, equipamentos)));
      relatorio.novos.push(item.idEstavel);
    } else if (atual.sourceHash === hash) {
      relatorio.inalterados.push(item.idEstavel);
    } else if (ESTAVEIS.has(atual.status)) {
      relatorio.conflitos.push(item.idEstavel);
    } else {
      const nova = novaPergunta(item, classificar(item, rotasExistentes, equipamentos));
      porId.set(item.idEstavel, {
        ...nova,
        authorId: atual.authorId,
        relatedArticle: atual.relatedArticle,
        reviewNotes: [...atual.reviewNotes, `Rascunho atualizado pela fonte (revisão ${atual.revision + 1}).`],
        revision: atual.revision + 1,
      });
      relatorio.atualizados.push(item.idEstavel);
    }
  }
  for (const id of porId.keys()) if (!vistos.has(id)) relatorio.ausentesNaFonte.push(id);
  return { lista: ordenar([...porId.values()]), relatorio };
}

/* ----------------------------------------------------------- portões */

/** Texto que não pode aparecer numa resposta publicada. */
const MARCADOR_INTERNO = /(\bTODO\b|\[confirmar|\[revisar|\bXXX\b|arquivo institucional|material institucional|do projeto\b|na auditoria|nesta etapa|\{\{)/i;

function dataValida(valor: string | null, agora: Date) {
  if (!valor || !/^\d{4}-\d{2}-\d{2}/.test(valor)) return false;
  const data = new Date(valor);
  return !Number.isNaN(data.getTime()) && data.getTime() <= agora.getTime();
}

/**
 * O que impede o item de estar no status em que está. Lista vazia = em ordem.
 * `agora` é parâmetro para o teste; datas futuras nunca valem como revisão.
 */
export function impedimentos(p: PerguntaEditorial, rotasPublicaveis: ReadonlySet<string>, agora = new Date()): string[] {
  const erros: string[] = [];
  if (!/^(Q\d{3}|FAQ\d{2})$/.test(p.idEstavel)) erros.push("ID fora do padrão Q000/FAQ00.");
  if (!p.question.trim()) erros.push("Pergunta vazia.");
  if (!p.answerDraft.trim()) erros.push("Minuta vazia.");
  if (!STATUS.includes(p.status)) erros.push(`Status desconhecido: ${p.status}.`);
  if (p.status !== "approved" && p.status !== "published") return erros;

  const resposta = (p.approvedAnswer ?? "").trim();
  if (!resposta) erros.push("Sem resposta aprovada.");
  if (MARCADOR_INTERNO.test(resposta)) erros.push("Resposta aprovada tem marcador interno ou fonte do projeto.");
  if (!p.reviewerId?.trim()) erros.push("Sem revisor identificado.");
  if (!dataValida(p.reviewedAt, agora)) erros.push("Sem data real de revisão (ou data no futuro).");
  if (p.publicationBlockers.length) erros.push(`Bloqueios em aberto: ${p.publicationBlockers.length}.`);
  if (p.riskLevel !== "baixo" && p.sourceRefs.length === 0) erros.push("Conteúdo técnico sem fonte registrada.");
  if (p.status === "published") {
    if (!dataValida(p.publishedAt, agora)) erros.push("Sem data real de publicação.");
    if (!rotasPublicaveis.has(p.primaryRoute)) erros.push(`Rota ${p.primaryRoute} não publica perguntas.`);
  }
  return erros;
}

/** Só o que pode ir ao ar, já com a resposta aprovada no lugar da minuta. */
export function publicadas(lista: readonly PerguntaEditorial[], rotasPublicaveis: ReadonlySet<string>, agora = new Date()) {
  return lista
    .filter((p) => p.status === "published" && impedimentos(p, rotasPublicaveis, agora).length === 0)
    .map((p) => ({
      id: p.idEstavel,
      rota: p.primaryRoute,
      ancora: p.anchorSlug,
      pergunta: p.question,
      resposta: (p.approvedAnswer ?? "").trim(),
    }));
}

export type PerguntaPublica = ReturnType<typeof publicadas>[number];

/* ------------------------------------------------------------- rotas */

/**
 * Rotas do renderizador público que não são de equipamento. Um teste confere
 * que a lista bate com `paginasPublicas()`: o script de importação roda fora
 * do Next e não pode importar o renderizador (`server-only`).
 */
export const ROTAS_FIXAS = [
  "/",
  "/sobre",
  "/contato",
  "/orcamento",
  "/infraestrutura-odontologica",
  "/assistencia-autorizada-evoxx",
  "/privacidade",
  "/termos",
] as const;

/** Onde uma pergunta publicada pode aparecer: tudo menos as páginas legais, mais a página de FAQ. */
export function rotasQuePublicamPerguntas(rotasDoSite: Iterable<string>) {
  const rotas = new Set([...rotasDoSite].filter((r) => r !== "/privacidade" && r !== "/termos"));
  rotas.add("/perguntas-frequentes");
  return rotas;
}
