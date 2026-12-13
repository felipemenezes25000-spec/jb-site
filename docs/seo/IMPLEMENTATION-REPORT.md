# Relatório de implementação — 13/12/2026

Base `c94ec63` na `main`. Entrega direta na `main` autorizada pelo dono nesta execução ("tudo aqui vai na main").

## Matriz de tarefas

| ID | Prioridade | Tarefa | Mudança | Teste/evidência | Status |
|---|---|---|---|---|---|
| T01 | P0 | Baseline | `BASELINE.md`, curl de produção, gates antes | logs locais | IMPLEMENTADO E TESTADO |
| T02 | P0 | Fonte única da empresa | `src/lib/empresa-publica.ts`; Titan passa a ler o painel; textos legais com marcadores de endereço/e-mail | `empresa-publica.test.ts`, `seo-site-publico.test.ts` ("identidade vinda do painel") | IMPLEMENTADO E TESTADO |
| T03 | P0 | Uma entidade só no JSON-LD | `@id` `/#jb` em todo o site; `seo.ts` sem `#organizacao`/`#local`; artigos com `publisher` → `#jb` | `seo-site-publico.test.ts` (JSON-LD) | IMPLEMENTADO E TESTADO |
| T04 | P0 | Robots | mantido (produção libera, preview fecha); política de robôs de IA documentada | `robots-e-sitemap.test.ts` | IMPLEMENTADO E TESTADO |
| T05 | P0 | Sitemap | gerado das páginas do renderizador (inclui institucionais); central/cases só com publicação; datas só editoriais | `robots-e-sitemap.test.ts` | IMPLEMENTADO E TESTADO |
| T06 | P0 | Domínio canônico | sem mudança de código; cadeia de 2 saltos do apex documentada | curl | IMPLEMENTADO — VALIDAÇÃO EXTERNA PENDENTE |
| T07 | P0 | Redirecionamentos legados | `/sobre`, `/contato`, `/orcamento` viram páginas; `/empresa`, `/estrutura` → `/sobre` | `REDIRECT-MAP.csv`; E2E "endereços do site em PHP" | IMPLEMENTADO E TESTADO |
| T08 | P1 | H1 da home | "Assistência técnica odontológica em São Paulo" (no desenho do eyebrow) + headline de marca | unit + verificação visual 320/390/1440 | IMPLEMENTADO E TESTADO |
| T09 | P1 | 17 fichas | bloco "resumo" (resposta direta, sinais, quando interromper o uso); descrições e palavras-chave próprias | unit (títulos/descrições únicos, sem preço/prazo); visual | IMPLEMENTADO — **RASCUNHO — REVISÃO HUMANA PENDENTE** do texto técnico |
| T10 | P1 | Páginas institucionais | `/sobre`, `/contato`, `/orcamento` (+garantia), `/infraestrutura-odontologica`, `/assistencia-autorizada-evoxx` | unit + E2E + visual | IMPLEMENTADO E TESTADO |
| T11 | P1 | Regiões, marcas, preventiva, equipe | não criadas | — | BLOQUEADO (dados do negócio) |
| T12 | P1 | Links internos | navegação e rodapé para as páginas novas; central/cases no rodapé só com publicação | unit (links internos válidos) | IMPLEMENTADO E TESTADO |
| T13 | P1 | `llms.txt` | rota gerada da mesma fonte; arquivo estático removido | `llms-e-indexnow.test.ts`; E2E | IMPLEMENTADO E TESTADO |
| T14 | P1 | IndexNow | chave em `/indexnow-chave.txt` (404 sem env), script com prévia/envio | `llms-e-indexnow.test.ts` | IMPLEMENTADO — VALIDAÇÃO EXTERNA PENDENTE (chave) |
| T15 | P0 | Medição do funil | ponte `jb:analytics` → `medir()`; eventos novos na taxonomia; WhatsApp sem número fixo no rastreio | `ponte-titan.test.ts` | IMPLEMENTADO — VALIDAÇÃO EXTERNA PENDENTE (DebugView) |
| T16 | P1 | Biblioteca de 270 perguntas | inventário, importação idempotente, portões, revisão por script, renderização do publicado, `/perguntas-frequentes` condicional | `perguntas-editoriais.test.ts` (17 testes) | IMPLEMENTADO E TESTADO; conteúdo **RASCUNHO — REVISÃO HUMANA PENDENTE** (0 publicado) |
| T17 | P1 | Central Técnica e cases | fluxo existente mantido; mapa 40 × 20 pautas; guia de cases | `CONTENT-PLAN.md`, `CASE-PUBLICATION-GUIDE.md` | RASCUNHO — REVISÃO HUMANA PENDENTE |
| T18 | P1 | SEO local | matriz NAP com fontes; divergências Airmed/EVOXX | `LOCAL-SEO.md` | IMPLEMENTADO — VALIDAÇÃO EXTERNA PENDENTE |
| T19 | P1 | Benchmark GEO | 50 consultas, método, modelo de registro | `GEO-QUERY-BENCHMARK.md` | IMPLEMENTADO — VALIDAÇÃO EXTERNA PENDENTE (execução) |
| T20 | P1 | Performance | sem regressão de recursos críticos; medição não realizada | `PERFORMANCE-AND-QA.md` | NÃO INICIADO (medição) |
| T22 | P0 | 404 real | `/perguntas-frequentes` sem FAQ publicada → rewrite para caminho inexistente (404 real, conferido com `next start`); soft 404 anterior de `/central-tecnica/[slug]` e `/cases/[slug]` resolvido no `src/proxy.ts` (verificação em `/api/publicacoes/existe`, cache curto, falha nunca vira 404) | unit `publicacao-inexistente.test.ts` (12) + `next start` + E2E | IMPLEMENTADO E TESTADO |
| T21 | P2 | Concorrência e autoridade | matriz pública e plano | `COMPETITIVE-AND-AUTHORITY.md` | IMPLEMENTADO — VALIDAÇÃO EXTERNA PENDENTE |

## Arquivos

**Novos:** `src/lib/empresa-publica.ts`, `src/lib/llms.ts`, `src/lib/indexnow.ts`, `src/lib/perguntas-editoriais.ts`, `src/lib/analytics/ponte-titan.ts`, `src/components/titan/institucional.mjs`, `src/components/titan/conteudo-equipamentos.json`, `src/conteudo/perguntas-editoriais.json`, `src/app/llms.txt/route.ts`, `src/app/indexnow-chave.txt/route.ts`, `src/app/(site)/{sobre,contato,orcamento,infraestrutura-odontologica,assistencia-autorizada-evoxx,perguntas-frequentes}/page.tsx`, `scripts/indexnow.ts`, `scripts/perguntas-importar.ts`, `scripts/perguntas-revisar.ts`, 6 arquivos de teste unitário, `docs/seo/*`.

**Alterados:** `src/components/titan/render.mjs` (identidade do painel, H1, resumo, links, grafo, perguntas publicadas), `pagina.tsx` (painel + publicações + 404 condicional), `legal.json` (endereço/e-mail do painel), `interacoes.js` (rastreio sem número fixo), `public/jb-titan.css` (peças novas no mesmo vocabulário), `src/app/sitemap.ts`, `src/lib/seo.ts`, `src/lib/site-publico.ts` (`casesTemPublicacao`), `src/app/acoes/admin-cases.ts` (invalida cache de cases, sitemap e llms), `src/components/analytics/medicao.tsx`, `src/lib/analytics/taxonomia.ts`, `next.config.ts` (redirecionamentos), `package.json` (scripts), `tests/e2e-assistencia/site-atual.spec.ts`, `docs/site-publico-assistencia.md`.

**Removido:** `public/llms.txt` (substituído pela rota).

Sem migração de banco. Sem dependência nova.

## Antes × depois (código; produção depende do deploy)

| Item | Antes | Depois |
|---|---|---|
| Rotas indexáveis do renderizador | 20 | 25 |
| Entidades da empresa no grafo | 2–3 `@id` diferentes | 1 (`/#jb`) |
| H1 da home | só headline de marca | serviço + cidade + headline |
| Fichas | ~140 caracteres de intro + 2 FAQs próprias | + resposta direta, sinais e segurança (minuta) |
| Telefone/nome/horário editados no painel | não chegavam à home nem às fichas | chegam a todas as páginas e ao JSON-LD |
| Eventos do funil da triagem no GA4 | nenhum | 6 eventos (com consentimento) |
| `llms.txt` | estático | gerado |
| Testes unitários | 402 | 473 |
