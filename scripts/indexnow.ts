/* ============================================================================
   Aviso IndexNow de URLs novas ou alteradas (Bing e outros buscadores)

   Uso — a prévia é o padrão; enviar exige `--enviar`:

     INDEXNOW_KEY=... pnpm exec tsx scripts/indexnow.ts https://www.jbsolucoesodontologicas.com.br/sobre
     INDEXNOW_KEY=... pnpm exec tsx scripts/indexnow.ts --sitemap
     INDEXNOW_KEY=... pnpm exec tsx scripts/indexnow.ts --sitemap --enviar

   Antes do primeiro envio, a mesma chave precisa estar configurada na Vercel
   (produção) e `/indexnow-chave.txt` precisa responder 200 com ela. Avise só
   URLs que mudaram de verdade: o protocolo pede para não reenviar tudo sem
   motivo. Avisar não garante rastreamento nem indexação.
   ============================================================================ */

import { CAMINHO_DA_CHAVE, ENDPOINT_INDEXNOW, montarEnvio } from "../src/lib/indexnow";

const ORIGEM = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.jbsolucoesodontologicas.com.br").replace(/\/+$/, "");
const argumentos = process.argv.slice(2);
const enviar = argumentos.includes("--enviar");

async function urlsDoSitemap() {
  const resposta = await fetch(`${ORIGEM}/sitemap.xml`);
  if (!resposta.ok) throw new Error(`sitemap respondeu ${resposta.status}`);
  const xml = await resposta.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

async function main() {
  const urls = argumentos.includes("--sitemap")
    ? await urlsDoSitemap()
    : argumentos.filter((a) => !a.startsWith("--"));

  const resultado = montarEnvio(ORIGEM, process.env.INDEXNOW_KEY?.trim(), urls);
  if (!resultado.ok) {
    console.error(`IndexNow: ${resultado.motivo}`);
    process.exitCode = 1;
    return;
  }

  const { envio, descartadas } = resultado;
  if (descartadas.length) console.warn(`Descartadas (fora do domínio ou privadas): ${descartadas.join(", ")}`);
  console.log(`${envio.urlList.length} URL(s) para ${envio.host}.`);

  const chave = await fetch(`${ORIGEM}${CAMINHO_DA_CHAVE}`);
  const publicada = chave.ok && (await chave.text()).trim() === envio.key;
  if (!publicada) {
    console.error(`A chave não está publicada em ${ORIGEM}${CAMINHO_DA_CHAVE}. Configure INDEXNOW_KEY na Vercel antes.`);
    process.exitCode = 1;
    return;
  }

  if (!enviar) {
    console.log("Prévia (nada enviado). Repita com --enviar para avisar:");
    for (const url of envio.urlList) console.log(`  ${url}`);
    return;
  }

  const resposta = await fetch(ENDPOINT_INDEXNOW, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(envio),
  });
  /* 200 e 202 são aceitos pelo protocolo; 4xx traz o motivo no status. */
  console.log(`IndexNow respondeu ${resposta.status} ${resposta.statusText}`);
  if (resposta.status >= 400) process.exitCode = 1;
}

main().catch((erro) => {
  console.error(erro);
  process.exitCode = 1;
});
