/* ============================================================================
   Importa a biblioteca de perguntas do dono para o inventário versionado

   Uso:
     pnpm perguntas:importar "D:\JB_SUPER_PROMPT_ADICIONAL_250_PERGUNTAS_20_FAQ_SEO_AEO_GEO.md"
     pnpm perguntas:importar <arquivo.md> --prever   # só o relatório, sem gravar

   Garantias (testadas em tests/unitarios/perguntas-editoriais.test.ts):
     1. Idempotente: a mesma fonte duas vezes não cria nem muda nada.
     2. Nada é publicado: todo item novo entra como rascunho ou em revisão,
        com o motivo de cada bloqueio.
     3. Aprovado, publicado ou arquivado nunca é sobrescrito; mudança na fonte
        vira conflito no relatório.
   ============================================================================ */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import equipment from "../src/components/titan/equipment.json";
import { importar, lerFonteMarkdown, ROTAS_FIXAS, type PerguntaEditorial } from "../src/lib/perguntas-editoriais";

const DESTINO = resolve(__dirname, "../src/conteudo/perguntas-editoriais.json");
const fonte = process.argv[2];
const prever = process.argv.includes("--prever");

if (!fonte || !existsSync(fonte)) {
  console.error("Informe o arquivo Markdown da biblioteca: pnpm perguntas:importar <arquivo.md>");
  process.exit(1);
}

const itens = lerFonteMarkdown(readFileSync(fonte, "utf8"));
const existentes: PerguntaEditorial[] = existsSync(DESTINO) ? JSON.parse(readFileSync(DESTINO, "utf8")) : [];
const equipamentos = new Set(equipment.map((e) => e.slug));
const rotas = new Set<string>([...ROTAS_FIXAS, ...equipment.map((e) => `/${e.slug}`)]);

const { lista, relatorio } = importar(existentes, itens, rotas, equipamentos);

const porStatus = lista.reduce<Record<string, number>>((acc, p) => ({ ...acc, [p.status]: (acc[p.status] ?? 0) + 1 }), {});
console.log(`Fonte: ${itens.length} itens (${itens.filter((i) => i.idEstavel.startsWith("Q")).length} Q + ${itens.filter((i) => i.idEstavel.startsWith("FAQ")).length} FAQ)`);
console.log(`Novos ${relatorio.novos.length} · atualizados ${relatorio.atualizados.length} · inalterados ${relatorio.inalterados.length}`);
if (relatorio.conflitos.length) console.warn(`Conflitos (fonte mudou em item já aprovado — preservado): ${relatorio.conflitos.join(", ")}`);
if (relatorio.ausentesNaFonte.length) console.warn(`Na biblioteca e fora da fonte (preservados): ${relatorio.ausentesNaFonte.join(", ")}`);
console.log("Por status:", porStatus);

if (prever) {
  console.log("Prévia: nada foi gravado.");
} else {
  writeFileSync(DESTINO, `${JSON.stringify(lista, null, 1)}\n`, "utf8");
  console.log(`Gravado em ${DESTINO}`);
}
