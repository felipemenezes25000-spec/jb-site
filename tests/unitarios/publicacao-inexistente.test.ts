import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const banco = vi.hoisted(() => ({
  article: { findFirst: vi.fn() },
  techCase: { findFirst: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: banco }));

import { GET } from "@/app/api/publicacoes/existe/route";
import { CAMINHO_SEM_PUBLICACAO, publicacaoDoCaminho, slugValido } from "@/lib/publicacoes-no-proxy";
import { proxy } from "@/proxy";

/* ============================================================================
   404 de verdade para artigo ou case que não está publicado

   Antes, `/central-tecnica/<slug inexistente>` respondia 200 com `noindex`
   (o `notFound()` chegava depois do shell de Cache Components). O proxy agora
   pergunta à rota interna antes do streaming e reescreve para o 404 do site.
   Erro na verificação nunca vira 404: a página segue como antes.
   ============================================================================ */

describe("caminho de publicação", () => {
  it("reconhece só a página de um artigo ou case", () => {
    expect(publicacaoDoCaminho("/central-tecnica/autoclave-nao-pressuriza")).toEqual({
      tipo: "artigo",
      slug: "autoclave-nao-pressuriza",
    });
    expect(publicacaoDoCaminho("/cases/compressor-da-clinica/")).toEqual({ tipo: "case", slug: "compressor-da-clinica" });
    expect(publicacaoDoCaminho("/central-tecnica")).toBeNull();
    expect(publicacaoDoCaminho("/cases/")).toBeNull();
    expect(publicacaoDoCaminho("/central-tecnica/a/b")).toBeNull();
    expect(publicacaoDoCaminho("/autoclave")).toBeNull();
  });

  it("slug fora do formato do painel não pode existir", () => {
    expect(slugValido("autoclave-nao-pressuriza")).toBe(true);
    expect(slugValido("Autoclave")).toBe(false);
    expect(slugValido("com espaço")).toBe(false);
    expect(slugValido("a".repeat(81))).toBe(false);
    expect(slugValido("")).toBe(false);
  });
});

describe("rota /api/publicacoes/existe", () => {
  beforeEach(() => {
    banco.article.findFirst.mockReset();
    banco.techCase.findFirst.mockReset();
  });

  const pedir = (consulta: string) => GET(new Request(`http://localhost/api/publicacoes/existe?${consulta}`));

  it("só publicado conta, com a mesma regra das páginas", async () => {
    banco.article.findFirst.mockResolvedValue({ id: "1" });
    const resposta = await pedir("tipo=artigo&slug=autoclave-nao-pressuriza");
    expect(await resposta.json()).toEqual({ existe: true });
    expect(banco.article.findFirst).toHaveBeenCalledWith({
      where: { slug: "autoclave-nao-pressuriza", status: "publicado" },
      select: { id: true },
    });
    expect(resposta.headers.get("Cache-Control")).toBe("no-store");

    banco.techCase.findFirst.mockResolvedValue(null);
    expect(await (await pedir("tipo=case&slug=rascunho-qualquer")).json()).toEqual({ existe: false });
  });

  it("tipo ou slug inválido responde não, sem ir ao banco", async () => {
    expect(await (await pedir("tipo=produto&slug=x")).json()).toEqual({ existe: false });
    expect(await (await pedir("tipo=artigo&slug=Nome%20Grande")).json()).toEqual({ existe: false });
    expect(banco.article.findFirst).not.toHaveBeenCalled();
  });

  it("banco fora do ar é 503, não 'não existe'", async () => {
    const silencio = vi.spyOn(console, "error").mockImplementation(() => {});
    banco.article.findFirst.mockRejectedValue(new Error("sem banco"));
    const resposta = await pedir("tipo=artigo&slug=autoclave-nao-pressuriza");
    expect(resposta.status).toBe(503);
    silencio.mockRestore();
  });
});

describe("proxy", () => {
  const busca = vi.fn();
  beforeEach(() => {
    busca.mockReset();
    vi.stubGlobal("fetch", busca);
  });
  afterEach(() => vi.unstubAllGlobals());

  const reescreveuPara404 = (resposta: Response) =>
    (resposta.headers.get("x-middleware-rewrite") ?? "").endsWith(CAMINHO_SEM_PUBLICACAO);

  it("artigo que não está publicado vira o 404 do site", async () => {
    busca.mockResolvedValue(Response.json({ existe: false }));
    const resposta = await proxy(new NextRequest("http://localhost:3000/central-tecnica/nao-existe-1"));
    expect(reescreveuPara404(resposta)).toBe(true);
    expect(String(busca.mock.calls[0][0])).toBe(
      "http://localhost:3000/api/publicacoes/existe?tipo=artigo&slug=nao-existe-1",
    );
  });

  it("case publicado segue para a página", async () => {
    busca.mockResolvedValue(Response.json({ existe: true }));
    const resposta = await proxy(new NextRequest("http://localhost:3000/cases/case-publicado-1"));
    expect(reescreveuPara404(resposta)).toBe(false);
  });

  it("verificação com erro, 503 ou proteção de preview não derruba a página", async () => {
    busca.mockRejectedValueOnce(new Error("rede"));
    expect(reescreveuPara404(await proxy(new NextRequest("http://localhost:3000/cases/case-sem-rede")))).toBe(false);
    busca.mockResolvedValueOnce(new Response("protegido", { status: 401 }));
    expect(reescreveuPara404(await proxy(new NextRequest("http://localhost:3000/cases/case-preview")))).toBe(false);
    busca.mockResolvedValueOnce(Response.json({ erro: "indisponivel" }, { status: 503 }));
    expect(reescreveuPara404(await proxy(new NextRequest("http://localhost:3000/cases/case-sem-banco")))).toBe(false);
  });

  it("slug impossível é 404 sem consultar nada; hub e outras rotas não consultam", async () => {
    const resposta = await proxy(new NextRequest("http://localhost:3000/central-tecnica/Com%20Espaco"));
    expect(reescreveuPara404(resposta)).toBe(true);
    await proxy(new NextRequest("http://localhost:3000/central-tecnica"));
    await proxy(new NextRequest("http://localhost:3000/autoclave"));
    expect(busca).not.toHaveBeenCalled();
  });

  it("guarda a resposta por um tempo: a mesma publicação não é consultada duas vezes", async () => {
    busca.mockResolvedValue(Response.json({ existe: true }));
    await proxy(new NextRequest("http://localhost:3000/central-tecnica/artigo-repetido"));
    await proxy(new NextRequest("http://localhost:3000/central-tecnica/artigo-repetido"));
    expect(busca).toHaveBeenCalledTimes(1);
  });

  it("em produção a verificação vai direto em https, no mesmo host", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.jbsolucoesodontologicas.com.br");
    busca.mockResolvedValue(Response.json({ existe: false }));
    const resposta = await proxy(new NextRequest("http://www.jbsolucoesodontologicas.com.br/cases/caso-em-producao"));
    expect(reescreveuPara404(resposta)).toBe(true);
    expect(String(busca.mock.calls[0][0])).toBe(
      "https://www.jbsolucoesodontologicas.com.br/api/publicacoes/existe?tipo=case&slug=caso-em-producao",
    );
    vi.unstubAllEnvs();
  });

  it("só navegação é verificada", async () => {
    await proxy(new NextRequest("http://localhost:3000/central-tecnica/post-qualquer", { method: "POST" }));
    expect(busca).not.toHaveBeenCalled();
  });
});
