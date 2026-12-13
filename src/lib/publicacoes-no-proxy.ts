/* ============================================================================
   Endereço de publicação: o proxy decide se é 404 antes de a página começar

   Com Cache Components, toda rota dinâmica envia primeiro um shell estático
   com status 200. O `notFound()` de `/central-tecnica/[slug]` e
   `/cases/[slug]` chegava depois disso: a resposta saía 200 com `noindex`
   (soft 404). A documentação do Next manda checar a existência no proxy,
   antes do streaming — e é o que `src/proxy.ts` faz com estas funções.

   Módulo sem import nenhum: o proxy é pensado para rodar separado do código de
   renderização e não deve depender do resto da aplicação.
   ============================================================================ */

export type TipoDePublicacao = "artigo" | "case";

const BASES: Record<string, TipoDePublicacao> = {
  "central-tecnica": "artigo",
  cases: "case",
};

/** Mesmo formato de `slugDeArtigo`: minúsculas, dígitos e hífen, até 80. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugValido(slug: string) {
  return slug.length > 0 && slug.length <= 80 && SLUG.test(slug);
}

/**
 * `/central-tecnica/<slug>` ou `/cases/<slug>` (com ou sem barra final) →
 * tipo e slug. O hub (`/central-tecnica`, `/cases`) e qualquer caminho mais
 * fundo devolvem `null`: não são página de uma publicação.
 */
export function publicacaoDoCaminho(caminho: string): { tipo: TipoDePublicacao; slug: string } | null {
  const partes = caminho.replace(/\/+$/, "").split("/");
  if (partes.length !== 3 || partes[0] !== "") return null;
  const tipo = BASES[partes[1]];
  if (!tipo || !partes[2]) return null;
  let slug: string;
  try {
    slug = decodeURIComponent(partes[2]);
  } catch {
    slug = partes[2];
  }
  return { tipo, slug };
}

/** Caminho que nenhuma rota atende: reescrever para ele produz o 404 do site. */
export const CAMINHO_SEM_PUBLICACAO = "/_publicacao-inexistente";

/** Rota interna que responde se a publicação existe. */
export function urlDaVerificacao(origem: string, publicacao: { tipo: TipoDePublicacao; slug: string }) {
  const url = new URL("/api/publicacoes/existe", origem);
  url.searchParams.set("tipo", publicacao.tipo);
  url.searchParams.set("slug", publicacao.slug);
  return url;
}
