import { prisma } from "@/lib/prisma";
import { slugValido } from "@/lib/publicacoes-no-proxy";

/**
 * A publicação existe? Usada pelo `src/proxy.ts` para responder 404 de
 * verdade a `/central-tecnica/<slug>` e `/cases/<slug>` inexistentes.
 *
 * A regra é a mesma das páginas: slug com status `publicado`. Rascunho, em
 * revisão e arquivado respondem `false` — a rota não revela o que não está no
 * ar. Banco fora do ar responde 503, e o proxy deixa a página seguir como
 * antes (no pior caso, o `notFound()` dela com `noindex`). Ler `request.url`
 * já torna a rota dinâmica: nada aqui é prerenderizado.
 */
export async function GET(request: Request) {
  const cabecalhos = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  const url = new URL(request.url);
  const tipo = url.searchParams.get("tipo");
  const slug = url.searchParams.get("slug") ?? "";

  if ((tipo !== "artigo" && tipo !== "case") || !slugValido(slug)) {
    return Response.json({ existe: false }, { headers: cabecalhos });
  }

  try {
    const onde = { slug, status: "publicado" as const };
    const achado =
      tipo === "artigo"
        ? await prisma.article.findFirst({ where: onde, select: { id: true } })
        : await prisma.techCase.findFirst({ where: onde, select: { id: true } });
    return Response.json({ existe: !!achado }, { headers: cabecalhos });
  } catch (erro) {
    console.error("[publicacoes/existe] banco indisponível", erro);
    return Response.json({ erro: "indisponivel" }, { status: 503, headers: cabecalhos });
  }
}
