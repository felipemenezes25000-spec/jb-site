# Testes, performance e acessibilidade — 13/12/2026

## Comandos executados (máquina local, Windows)

| Comando | Antes | Depois |
|---|---|---|
| `pnpm arquitetura:verificar` | OK | OK |
| `pnpm typecheck` | OK | OK |
| `pnpm exec vitest run --maxWorkers=2` | 25 arquivos, 402 testes | 31 arquivos, 473 testes, todos passando |
| `pnpm lint` | 0 erros, 25 avisos | 0 erros, os mesmos 25 avisos |
| `pnpm perguntas:revisar --validar` | — | 270 itens, nenhum fora das regras |
| `pnpm build` | — | OK (52 s); 25 rotas públicas estáticas, `/llms.txt` estático, `/indexnow-chave.txt` dinâmico; 30 `prisma:error` esperados (banco local ausente, caiu nos padrões) |
| `next start` + curl | — | 200 nas 25 páginas e no `llms.txt`; 404 real em `/perguntas-frequentes` e rota inexistente; 404 em `/indexnow-chave.txt`; 410 em `/loja`; 308 de `/empresa`, `/estrutura` e barra final |
| E2E público (`tests/e2e-assistencia`) contra `next dev`, Chrome instalado, projetos desktop e mobile | não executável (sem Chromium do Playwright, sem banco) | 28 passaram, 37 falharam, 3 pulados — ver análise |

### Análise do E2E local

O banco local (Docker `jb-pg`, porta 5433) não existe nesta máquina e o Chromium do Playwright não está instalado; o E2E rodou com o Chrome do sistema contra o servidor de desenvolvimento, que cai nos dados padrão do painel e registra no console do navegador o aviso "configurações indisponíveis".

| Causa | Testes | Leitura |
|---|---:|---|
| Erro de console do banco ausente (a asserção final `erros == []`) | 31 | todas as outras asserções desses testes passaram (H1, título, descrição, canonical, Open Graph, JSON-LD, 5 FAQs, cuidados, triagem, WhatsApp) |
| Tempo do `next dev` esperando o banco (goto/requisição/teste) | 4 | ambiente |
| Título do ultrassom sem "Ultrassom e profilaxia" | 1 | **defeito real, corrigido** (palavra-chave e descrição) e coberto por teste unitário |
| H1 ausente por 8 s em `/seladora` (esqueleto de carregamento) | 1 | ambiente (passou no desktop) |

Passaram, entre outros: canonical/Open Graph/JSON-LD da home e da ficha, triagem em quatro etapas, catálogo, visita de infraestrutura, barra da ficha, páginas legais sem barra, `/empresa` e `/estrutura` → `/sobre`, `llms.txt`, todos os 410 da loja.

A validação oficial completa (PostgreSQL efêmero, build, E2E, axe e responsividade de 320 a 1920 px) roda no CI a cada push na `main` (`.github/workflows/validacao.yml`) e localmente com `pnpm validacao:final` (Docker).

## Verificação visual (navegador do app, `next dev`)

- Home 1440, 390 e 320 px: composição igual à anterior; o H1 ganhou a linha "Assistência técnica odontológica em São Paulo" no desenho do eyebrow (Manrope, vermelho, caixa alta); a 320 px ela quebra em duas linhas. Um H1, sem rolagem lateral.
- `/autoclave` 1440: bloco "resumo" no mesmo vocabulário editorial (eyebrow, H2, lista com ícone, segurança).
- `/sobre`, `/infraestrutura-odontologica`, `/assistencia-autorizada-evoxx` 1440 e `/orcamento`, `/contato` 390: abertura igual à das fichas, cartões, linha do tempo e cartão verificado do Titan; sem rolagem lateral; barra de WhatsApp do celular presente.

## Performance

**Não medido nesta execução.** A API pública do PageSpeed Insights respondeu `Quota exceeded` para todas as URLs, e não houve janela de máquina para Lighthouse local repetido em condições comparáveis.

O que muda no carregamento:
- Fichas: +1 seção de HTML/CSS (sem imagem, sem JS). Páginas institucionais: uma imagem acima da dobra com `fetchpriority="high"`, as demais `lazy`.
- CSS: cerca de 60 linhas novas em `public/jb-titan.css`.
- JS do cliente: um ouvinte a mais (`jb:analytics` → `medir`), sem dependência nova. O texto editorial das fichas e as 270 perguntas ficam só no servidor (não entram no bundle do navegador).

Para medir depois do deploy (mediana de 3, mobile e desktop): `/`, `/autoclave`, `/compressor`, `/sobre`. Metas de campo (p75): LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. O site já coleta LCP/INP/CLS reais com consentimento (`web_vital`).

## Acessibilidade

- Um H1 por página, hierarquia H2/H3, trilha com `aria-label`, seções novas com `aria-labelledby`, ícones `aria-hidden`.
- Links dentro de parágrafos em linha (alvo do texto), botões com 44 px herdados do Titan.
- axe/responsividade completos: no CI.

## Backlog de vídeos técnicos (sem `VideoObject` até existirem vídeos reais)

Sinais de falha em autoclave; como a avaliação acontece; consertar ou substituir; manutenção preventiva; documentação do atendimento; compressor (pressão e ruído); cadeira (movimento); sucção; infraestrutura antes da instalação; como preparar a visita; equipe e credenciamento EVOXX. Cada um com título, resumo, transcrição, legenda, miniatura, página relacionada e CTA.
