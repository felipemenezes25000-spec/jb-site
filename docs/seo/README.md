# SEO, AEO e GEO do site público da JB

Execução de 13/12/2026 dos prompts `JB_HIPER_MEGA_PROMPT_SEO_AEO_GEO.md` e `JB_SUPER_PROMPT_ADICIONAL_250_PERGUNTAS_20_FAQ_SEO_AEO_GEO.md`. Comece pelo relatório.

| Arquivo | Conteúdo |
|---|---|
| [IMPLEMENTATION-REPORT.md](IMPLEMENTATION-REPORT.md) | o que mudou, como foi testado, matriz de status |
| [BASELINE.md](BASELINE.md) | estado inicial, produção observada, gates antes |
| [ROUTE-INVENTORY.csv](ROUTE-INVENTORY.csv) | rotas, status, indexação, sitemap, intenção |
| [REDIRECT-MAP.csv](REDIRECT-MAP.csv) | 410 da loja, 308 legados, mudanças de 13/12 |
| [ENTITY-AND-SCHEMA.md](ENTITY-AND-SCHEMA.md) | fonte única da empresa e grafo JSON-LD |
| [LOCAL-SEO.md](LOCAL-SEO.md) | NAP por fonte, divergências, Perfil da Empresa |
| [CONTENT-PLAN.md](CONTENT-PLAN.md) | biblioteca de 270 perguntas, 40 pautas × 20 existentes, lotes |
| [PERGUNTAS-REVISAO.csv](PERGUNTAS-REVISAO.csv) | as 270 minutas com status e bloqueios, para revisar em planilha |
| [CASE-PUBLICATION-GUIDE.md](CASE-PUBLICATION-GUIDE.md) | autorização e fluxo de cases |
| [GEO-QUERY-BENCHMARK.md](GEO-QUERY-BENCHMARK.md) / [GEO-RESULTS-TEMPLATE.csv](GEO-RESULTS-TEMPLATE.csv) | 50 consultas, método e registro |
| [MEASUREMENT.md](MEASUREMENT.md) | eventos, funil, privacidade |
| [EXTERNAL-SETUP.md](EXTERNAL-SETUP.md) | Search Console, Bing, IndexNow, GA4, Meta, domínio |
| [COMPETITIVE-AND-AUTHORITY.md](COMPETITIVE-AND-AUTHORITY.md) | concorrência pública e referências legítimas |
| [PERFORMANCE-AND-QA.md](PERFORMANCE-AND-QA.md) | testes executados, performance, limitações |
| [RELEASE-AND-ROLLBACK.md](RELEASE-AND-ROLLBACK.md) | conferência pós-deploy e reversão |
| [ROADMAP.md](ROADMAP.md) | P0/P1/P2 e o que ficou de fora |

Código principal: `src/lib/empresa-publica.ts`, `src/components/titan/render.mjs`, `src/components/titan/institucional.mjs`, `src/components/titan/conteudo-equipamentos.json`, `src/lib/perguntas-editoriais.ts`, `src/conteudo/perguntas-editoriais.json`, `src/lib/llms.ts`, `src/app/llms.txt/route.ts`, `src/lib/indexnow.ts`, `src/lib/analytics/ponte-titan.ts`.
