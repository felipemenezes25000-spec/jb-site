import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const banco = vi.hoisted(() => ({
  article: { findMany: vi.fn() },
  techCase: { findMany: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: banco }));

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { paginasPublicas } from "@/components/titan/render.mjs";
import { SITE_URL } from "@/lib/seo";

describe("robots.txt", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("produção libera o site público e fecha só as rotas privadas", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const r = robots();
    const regras = Array.isArray(r.rules) ? r.rules : [r.rules];
    /* Um grupo só, para todos os robôs: Googlebot, Bingbot, OAI-SearchBot e
       PerplexityBot leem as mesmas regras. Grupo específico por robô
       sobrescreveria as restrições globais sem querer. */
    expect(regras).toHaveLength(1);
    expect(regras[0].userAgent).toBe("*");
    expect(regras[0].allow).toBe("/");
    expect(regras[0].disallow).toEqual(["/admin", "/api", "/avaliar", "/e"]);
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it("preview e desenvolvimento não são indexáveis", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
    vi.stubEnv("VERCEL_ENV", "");
    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
  });
});

describe("sitemap.xml", () => {
  beforeEach(() => {
    banco.article.findMany.mockReset().mockResolvedValue([]);
    banco.techCase.findMany.mockReset().mockResolvedValue([]);
  });

  it("todas as páginas públicas do renderizador, sem repetir e sem data inventada", async () => {
    const mapa = await sitemap();
    const urls = mapa.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const pagina of paginasPublicas()) expect(urls).toContain(`${SITE_URL}/${pagina.slug}`);
    expect(urls.some((u) => /\/(central-tecnica|cases)/.test(u))).toBe(false);
    expect(mapa.every((e) => e.lastModified === undefined)).toBe(true);
    expect(urls.some((u) => /\/(admin|api|avaliar|e)(\/|$)/.test(u))).toBe(false);
  });

  it("artigo publicado entra com a data editorial real", async () => {
    const revisado = new Date("2026-12-01T12:00:00Z");
    banco.article.findMany.mockResolvedValue([
      { slug: "autoclave-nao-pressuriza", updatedAt: new Date(), reviewedAt: revisado, publishedAt: new Date("2026-11-01"), cover: null },
    ]);
    const mapa = await sitemap();
    const artigo = mapa.find((e) => e.url === `${SITE_URL}/central-tecnica/autoclave-nao-pressuriza`);
    expect(artigo?.lastModified).toEqual(revisado);
    expect(mapa.some((e) => e.url === `${SITE_URL}/central-tecnica`)).toBe(true);
  });

  it("banco fora do ar não derruba o sitemap", async () => {
    const silencio = vi.spyOn(console, "error").mockImplementation(() => {});
    banco.article.findMany.mockRejectedValue(new Error("sem banco"));
    const mapa = await sitemap();
    expect(mapa.length).toBe(paginasPublicas().length);
    silencio.mockRestore();
  });
});
