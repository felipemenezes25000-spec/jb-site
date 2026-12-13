import { connection } from "next/server";

import { chaveEmUso, chaveValida } from "@/lib/indexnow";

/**
 * Arquivo de chave do IndexNow (`@/lib/indexnow`): a chave pública do código
 * ou, se existir e for válida, a de `INDEXNOW_KEY`. A chave não é segredo — o
 * protocolo exige que ela seja pública.
 */
export async function GET() {
  await connection();
  const chave = chaveEmUso();
  if (!chaveValida(chave)) return new Response("Not found", { status: 404 });
  return new Response(chave, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
