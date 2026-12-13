# Baseline de SEO, AEO e GEO — 13/12/2026

Base: `main` em `c94ec63` (fix(site): amplia os botões de WhatsApp nas páginas editoriais), igual a `origin/main` no início do trabalho. Produção já servia o renderizador Titan (commit `47b34fc`, do mesmo dia).

## Ambiente e gates antes das mudanças

| Verificação | Resultado | Observação |
|---|---|---|
| `node_modules` | ausente no checkout | `pnpm install --frozen-lockfile` (27,8 s), sem mudança de lockfile |
| `pnpm arquitetura:verificar` | OK | |
| `pnpm typecheck` | OK (24 s) | |
| `pnpm exec vitest run --maxWorkers=2` | 25 arquivos, 402 testes, todos passando | |
| `pnpm lint` | 0 erros, 25 avisos | os mesmos 25 avisos continuam depois |
| E2E (Playwright) | não executável localmente no início | Chromium do Playwright não instalado; banco local (Docker `jb-pg`, porta 5433) inexistente |
| PageSpeed Insights (API pública) | **não medido** | cota diária da API anônima esgotada (`Quota exceeded`) |

## Produção observada (curl, 13/12/2026)

| URL | Status | Observação |
|---|---|---|
| `/robots.txt` | 200 | `Allow: /`, `Disallow: /admin /api /avaliar /e`, `Sitemap` absoluto, `Host` |
| `/sitemap.xml` | 200 | home + 17 equipamentos + privacidade + termos; sem `lastmod` inventado |
| `/llms.txt` | 200 | arquivo estático em `public/`, títulos e telefones escritos à mão |
| `/`, `/autoclave` | 200 | `index, follow`, canonical absoluto |
| `/central-tecnica`, `/cases` | 200 | `noindex, follow` (sem publicação) |
| `/nao-existe-xyz` | 404 | 404 real, sem soft 404 |
| `/loja` | 410 | loja encerrada |
| `http://jbsolucoesodontologicas.com.br/` | 308 → `https://jbsolucoesodontologicas.com.br/` → 308 → `https://www…/` | cadeia de dois saltos (configuração de domínio na Vercel) |
| `https://www…/autoclave/` | 308 → `/autoclave` | barra final converge |
| `https://www…/?utm_source=x` | 200 | canonical continua sem query |

## Achados confirmados (antes das mudanças)

1. **Duas identidades da empresa no JSON-LD.** O Titan publicava `LocalBusiness` com `@id` `/#jb`; `src/lib/seo.ts` usava `/#organizacao` e `/#local` (artigos da Central apontavam para `#organizacao`).
2. **Empresa escrita à mão no Titan.** Nome, WhatsApps, endereço, horário, e-mail e "desde 2011" estavam fixos em `render.mjs`; o que a equipe editava no painel não chegava à home nem às 17 fichas.
3. **H1 da home sem intenção de busca:** "Seu consultório não pode parar."
4. **`llms.txt` estático**, sujeito a divergir das páginas e do painel.
5. **Central Técnica e cases sem link no Titan:** quando houvesse publicação, seriam páginas órfãs.
6. **Funil da triagem não medido.** O Titan dispara `jb:analytics` (triagem iniciada/concluída, equipamento escolhido), mas nada ouvia o evento: só o clique no WhatsApp (`data-whatsapp`) chegava ao GA4/Ads/Meta.
7. **Fichas de equipamento rasas:** cerca de 140 caracteres de introdução, uma nota e duas perguntas próprias; descrições meta cortadas automaticamente da introdução.
8. **Link da EVOXX frágil:** `/assistencia/page/17/#:~:text=…` (paginação muda); `credenciais-de-marca.ts` já tinha a lista filtrada por São Paulo.
9. **Endereços legados `/sobre`, `/contato`, `/orcamento`** redirecionavam para âncoras da home.
10. **Dados da produção (painel)** batiam com `SETTING_DEFAULTS`: sem telefone fixo, WhatsApps de Jeferson e Jackson, Rua Domingos de Braga, 200 — Vila dos Remédios, segunda a sexta das 8h às 18h30.
11. **Soft 404 nas rotas editoriais:** `/central-tecnica/<inexistente>` e `/cases/<inexistente>` respondem **200** com `noindex` em produção. O `notFound()` roda depois que o esqueleto de `src/app/(site)/loading.tsx` já saiu com 200. O `noindex` evita indexação, mas não é 404 real. (Resolvido no mesmo dia: ver `IMPLEMENTATION-REPORT.md`, T22.)

## Hipóteses e dados ausentes

- Volume de busca, posições, cliques, backlinks, tráfego e receita: **sem acesso** (Search Console, GA4, Bing, ferramentas de SEO). Nada foi estimado.
- Core Web Vitals de campo e Lighthouse: **não medidos** nesta execução (ver `PERFORMANCE-AND-QA.md`).
- Endereço Jardim Iris citado na auditoria: **não encontrado** em fonte pública consultada (ver `LOCAL-SEO.md`).
