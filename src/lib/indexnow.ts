/* ============================================================================
   IndexNow — aviso de URL criada, alterada ou removida

   Protocolo aberto (https://www.indexnow.org/documentation) usado por Bing,
   Yandex e outros buscadores; o Google não participa. Avisar não garante
   rastreamento nem indexação: é só um aviso.

   A chave (8 a 128 caracteres: letras, dígitos e hífen) é pública por
   exigência do protocolo e é servida em `/indexnow-chave.txt`, na raiz do
   domínio — por isso vale para todas as URLs do site. O envio é manual e explícito (`scripts/indexnow.ts`), nunca a
   cada visita, e só para URLs canônicas do próprio domínio.
   ============================================================================ */

export const CAMINHO_DA_CHAVE = "/indexnow-chave.txt";

/**
 * Chave do site no IndexNow. O protocolo exige que ela seja pública (fica em
 * `/indexnow-chave.txt`), então mora aqui; `INDEXNOW_KEY` na Vercel, se
 * existir, tem precedência. Trocar a chave exige reavisar as URLs.
 */
export const CHAVE_PUBLICA_INDEXNOW = "a51411e58b853837416ed6e7d83349ae";

/** A chave em uso: a da variável, quando válida, ou a pública do código. */
export function chaveEmUso(env: string | undefined = process.env.INDEXNOW_KEY) {
  const daVariavel = env?.trim();
  return chaveValida(daVariavel) ? daVariavel : CHAVE_PUBLICA_INDEXNOW;
}

export const ENDPOINT_INDEXNOW = "https://api.indexnow.org/indexnow";
/** Limite do protocolo por requisição. */
export const MAXIMO_POR_ENVIO = 10_000;

const CHAVE_VALIDA = /^[A-Za-z0-9-]{8,128}$/;

export function chaveValida(chave: string | null | undefined): chave is string {
  return !!chave && CHAVE_VALIDA.test(chave);
}

export type EnvioIndexNow = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

export type ResultadoDoEnvio =
  | { ok: true; envio: EnvioIndexNow; descartadas: string[] }
  | { ok: false; motivo: string };

/**
 * Monta o corpo do POST. Descarta URL de outro domínio, com credencial,
 * fragmento ou rota privada; remove repetidas; respeita o limite do protocolo.
 */
export function montarEnvio(origem: string, chave: string | null | undefined, urls: readonly string[]): ResultadoDoEnvio {
  if (!chaveValida(chave)) return { ok: false, motivo: "INDEXNOW_KEY ausente ou inválida: o IndexNow fica desligado." };

  let base: URL;
  try {
    base = new URL(origem);
  } catch {
    return { ok: false, motivo: `Origem inválida: ${origem}` };
  }
  if (base.protocol !== "https:") return { ok: false, motivo: "O IndexNow só é usado com a origem HTTPS de produção." };

  const aceitas = new Set<string>();
  const descartadas: string[] = [];
  for (const bruta of urls) {
    let url: URL;
    try {
      url = new URL(bruta, base);
    } catch {
      descartadas.push(bruta);
      continue;
    }
    const privada = /^\/(admin|api|avaliar|e)(\/|$)/.test(url.pathname);
    if (url.host !== base.host || url.username || url.password || url.hash || privada) {
      descartadas.push(bruta);
      continue;
    }
    aceitas.add(url.toString());
  }

  const lista = [...aceitas];
  if (lista.length === 0) return { ok: false, motivo: "Nenhuma URL do próprio domínio para avisar." };
  if (lista.length > MAXIMO_POR_ENVIO) return { ok: false, motivo: `Mais de ${MAXIMO_POR_ENVIO} URLs num envio.` };

  return {
    ok: true,
    descartadas,
    envio: {
      host: base.host,
      key: chave,
      keyLocation: new URL(CAMINHO_DA_CHAVE, base).toString(),
      urlList: lista,
    },
  };
}
