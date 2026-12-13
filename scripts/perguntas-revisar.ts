/* ============================================================================
   Revisão editorial da biblioteca de perguntas

   pnpm perguntas:revisar                          # resumo por status, risco e bloqueio
   pnpm perguntas:revisar --validar                # portões; sai com erro se algo publicado não pode estar no ar
   pnpm perguntas:revisar --csv docs/seo/PERGUNTAS-REVISAO.csv
   pnpm perguntas:revisar --resolver Q011,Q012 --nota "Cobertura confirmada por Jeferson em 14/12/2026"
   pnpm perguntas:revisar --aprovar Q001,Q003 --revisor "Nome de quem revisou" [--autor "Nome"] [--fonte URL] [--data 2026-12-14]
   pnpm perguntas:revisar --publicar Q001,Q003 [--data 2026-12-14]
   pnpm perguntas:revisar --arquivar Q019

   Regras que o script impõe (as mesmas do site, em @/lib/perguntas-editoriais):
   - aprovar exige revisor real e nenhum bloqueio em aberto; a resposta
     aprovada começa igual à minuta e pode ser editada no JSON antes de publicar;
   - publicar exige item aprovado, data real e rota que publica perguntas;
   - conteúdo técnico (risco médio ou alto) exige fonte registrada;
   - nada de data no futuro e nada de revisor inventado: o nome vem de quem
     roda o comando.
   ============================================================================ */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import equipment from "../src/components/titan/equipment.json";
import {
  impedimentos,
  ordenar,
  ROTAS_FIXAS,
  rotasQuePublicamPerguntas,
  type PerguntaEditorial,
} from "../src/lib/perguntas-editoriais";

const ARQUIVO = resolve(__dirname, "../src/conteudo/perguntas-editoriais.json");
const args = process.argv.slice(2);
const valor = (nome: string) => {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
};
const valores = (nome: string) => args.flatMap((a, i) => (a === nome && args[i + 1] ? [args[i + 1]] : []));
const ids = (nome: string) => (valor(nome) ?? "").split(",").map((s) => s.trim()).filter(Boolean);

const lista: PerguntaEditorial[] = JSON.parse(readFileSync(ARQUIVO, "utf8"));
const porId = new Map(lista.map((p) => [p.idEstavel, p]));
const rotasPublicaveis = rotasQuePublicamPerguntas([...ROTAS_FIXAS, ...equipment.map((e) => `/${e.slug}`)]);
const hoje = new Date().toISOString().slice(0, 10);
const data = valor("--data") ?? hoje;
let alterou = false;
let falhou = false;

function exigir(id: string) {
  const p = porId.get(id);
  if (!p) throw new Error(`ID inexistente: ${id}`);
  return p;
}

function recusar(id: string, motivo: string) {
  console.error(`✗ ${id}: ${motivo}`);
  falhou = true;
}

if (data > hoje) {
  console.error(`Data no futuro (${data}). Revisão e publicação usam a data em que aconteceram.`);
  process.exit(1);
}

for (const id of ids("--resolver")) {
  const p = exigir(id);
  const nota = valor("--nota");
  if (!nota) {
    recusar(id, "--resolver exige --nota dizendo quem confirmou o quê e quando.");
    continue;
  }
  p.reviewNotes.push(`${data}: bloqueios resolvidos — ${nota} (eram: ${p.publicationBlockers.join(" | ") || "nenhum"})`);
  p.publicationBlockers = [];
  if (p.status === "needs_business_validation") p.status = p.riskLevel === "baixo" ? "draft" : "needs_technical_review";
  alterou = true;
  console.log(`✓ ${id}: bloqueios resolvidos → ${p.status}`);
}

for (const id of ids("--aprovar")) {
  const p = exigir(id);
  const revisor = valor("--revisor")?.trim();
  if (!revisor) {
    recusar(id, "--aprovar exige --revisor com o nome real de quem revisou.");
    continue;
  }
  const candidato: PerguntaEditorial = {
    ...p,
    status: "approved",
    approvedAnswer: p.approvedAnswer ?? p.answerDraft,
    reviewerId: revisor,
    authorId: valor("--autor")?.trim() || p.authorId,
    reviewedAt: data,
    sourceRefs: [...new Set([...p.sourceRefs, ...valores("--fonte")])],
  };
  const erros = impedimentos(candidato, rotasPublicaveis);
  if (erros.length) {
    recusar(id, erros.join(" "));
    continue;
  }
  candidato.reviewNotes = [...p.reviewNotes, `${data}: aprovado por ${revisor}.`];
  porId.set(id, candidato);
  alterou = true;
  console.log(`✓ ${id}: aprovado`);
}

for (const id of ids("--publicar")) {
  const p = exigir(id);
  if (p.status !== "approved" && p.status !== "published") {
    recusar(id, `só item aprovado pode ser publicado (está ${p.status}).`);
    continue;
  }
  const candidato: PerguntaEditorial = { ...p, status: "published", publishedAt: p.publishedAt ?? data };
  const erros = impedimentos(candidato, rotasPublicaveis);
  if (erros.length) {
    recusar(id, erros.join(" "));
    continue;
  }
  porId.set(id, candidato);
  alterou = true;
  console.log(`✓ ${id}: publicado em ${candidato.primaryRoute}#${candidato.anchorSlug}`);
}

for (const id of ids("--arquivar")) {
  const p = exigir(id);
  p.status = "archived";
  p.reviewNotes.push(`${data}: arquivado.`);
  alterou = true;
  console.log(`✓ ${id}: arquivado`);
}

const atual = ordenar([...porId.values()]);

if (args.includes("--validar")) {
  for (const p of atual) {
    const erros = impedimentos(p, rotasPublicaveis);
    if (erros.length) recusar(p.idEstavel, erros.join(" "));
  }
  if (!falhou) console.log(`✓ ${atual.length} itens; nenhum aprovado ou publicado fora das regras.`);
}

const csv = valor("--csv");
if (csv) {
  const celula = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const cabecalho = ["idEstavel", "grupo", "status", "riskLevel", "primaryRoute", "question", "answerDraft", "publicationBlockers", "sourceRefs", "reviewerId", "reviewedAt", "publishedAt"];
  const linhas = atual.map((p) =>
    [p.idEstavel, p.grupo, p.status, p.riskLevel, p.primaryRoute, p.question, p.answerDraft, p.publicationBlockers.join(" | "), p.sourceRefs.join(" "), p.reviewerId, p.reviewedAt, p.publishedAt].map(celula).join(","),
  );
  writeFileSync(resolve(csv), `﻿${cabecalho.join(",")}\n${linhas.join("\n")}\n`, "utf8");
  console.log(`CSV gravado em ${resolve(csv)}`);
}

if (!args.some((a) => a.startsWith("--"))) {
  const conta = (f: (p: PerguntaEditorial) => string) =>
    atual.reduce<Record<string, number>>((acc, p) => ({ ...acc, [f(p)]: (acc[f(p)] ?? 0) + 1 }), {});
  console.log(`Itens: ${atual.length}`);
  console.log("Status:", conta((p) => p.status));
  console.log("Risco:", conta((p) => p.riskLevel));
  const motivos = atual.flatMap((p) => p.publicationBlockers.map((b) => b.replace(/\(.*?\)/g, "(…)")));
  const ranking = Object.entries(motivos.reduce<Record<string, number>>((acc, m) => ({ ...acc, [m]: (acc[m] ?? 0) + 1 }), {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
  console.log("Bloqueios mais comuns:");
  for (const [motivo, n] of ranking) console.log(`  ${n} × ${motivo}`);
}

if (alterou && !falhou) writeFileSync(ARQUIVO, `${JSON.stringify(atual, null, 1)}\n`, "utf8");
if (alterou && falhou) console.error("Nada foi gravado: corrija os itens recusados e rode de novo.");
if (falhou) process.exitCode = 1;
