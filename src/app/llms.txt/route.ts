import { cacheLife, cacheTag } from "next/cache";

import { paginasPublicas } from "@/components/titan/render.mjs";
import { empresaDasConfiguracoes } from "@/lib/empresa-publica";
import { montarLlmsTxt } from "@/lib/llms";
import { prisma } from "@/lib/prisma";
import { urlAbsoluta } from "@/lib/seo";
import { configuracoesPublicas, ETIQUETA_CASES, ETIQUETA_CENTRAL } from "@/lib/site-publico";

/**
 * `/llms.txt`, montado da mesma fonte do site: páginas do renderizador
 * público, identidade do painel e o que a equipe publicou. Ver `@/lib/llms`.
 */

const TETO = 50;

async function publicacoes() {
  "use cache";
  cacheTag(ETIQUETA_CENTRAL, ETIQUETA_CASES);
  cacheLife("hours");
  try {
    const [artigos, cases] = await Promise.all([
      prisma.article.findMany({
        where: { status: "publicado" },
        orderBy: { publishedAt: "desc" },
        take: TETO,
        select: { slug: true, title: true },
      }),
      prisma.techCase.findMany({
        where: { status: "publicado" },
        orderBy: { publishedAt: "desc" },
        take: TETO,
        select: { slug: true, title: true },
      }),
    ]);
    return {
      artigos: artigos.map((a) => ({ title: a.title, url: urlAbsoluta(`/central-tecnica/${a.slug}`) })),
      cases: cases.map((c) => ({ title: c.title, url: urlAbsoluta(`/cases/${c.slug}`) })),
    };
  } catch (erro) {
    // Sem banco, o arquivo sai só com as páginas fixas: melhor do que um 500.
    console.error("[llms.txt] publicações indisponíveis", erro);
    return { artigos: [], cases: [] };
  }
}

export async function GET() {
  const [configuracoes, { artigos, cases }] = await Promise.all([configuracoesPublicas(), publicacoes()]);
  const texto = montarLlmsTxt({
    empresa: empresaDasConfiguracoes(configuracoes),
    paginas: paginasPublicas(),
    artigos,
    cases,
    central: urlAbsoluta("/central-tecnica"),
    listaDeCases: urlAbsoluta("/cases"),
  });
  return new Response(texto, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
