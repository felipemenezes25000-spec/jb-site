import { connection } from "next/server";

import { chaveValida } from "@/lib/indexnow";

/**
 * Arquivo de chave do IndexNow (`@/lib/indexnow`). Sem `INDEXNOW_KEY` válida,
 * 404: o recurso fica desligado e nada é anunciado. A chave não é segredo — o
 * protocolo exige que ela seja pública —, mas só existe quando alguém decide
 * ligar o IndexNow.
 */
export async function GET() {
  await connection();
  const chave = process.env.INDEXNOW_KEY?.trim();
  if (!chaveValida(chave)) return new Response("Not found", { status: 404 });
  return new Response(chave, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
