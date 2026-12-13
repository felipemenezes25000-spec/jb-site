# Publicação e reversão

A `main` publica direto no domínio oficial (Vercel). Este pacote não tem migração de banco: reverter é reverter código.

## Antes do push

1. `pnpm arquitetura:verificar`, `pnpm typecheck`, `pnpm exec vitest run --maxWorkers=2`, `pnpm lint`.
2. `pnpm perguntas:revisar --validar` (nenhum item aprovado/publicado fora das regras).
3. E2E público: `pnpm validacao:final` (Docker com PostgreSQL efêmero) ou o CI. Localmente, sem Docker e sem o Chromium do Playwright, rodar os E2E que não dependem do banco com o Chrome instalado.

## Depois do deploy (domínio real)

| Conferir | Esperado |
|---|---|
| `/`, 17 fichas, `/sobre`, `/contato`, `/orcamento`, `/infraestrutura-odontologica`, `/assistencia-autorizada-evoxx`, `/privacidade`, `/termos` | 200, um H1, canonical próprio, JSON-LD com `#jb` |
| `/empresa`, `/estrutura` | 308 → `/sobre` |
| `/perguntas-frequentes` | 404 real (rewrite no `next.config.ts` enquanto não houver FAQ publicada) |
| `/llms.txt` | 200 `text/plain`, gerado (lista as 25 páginas) |
| `/sitemap.xml` | 25 URLs públicas; sem central/cases enquanto vazios |
| `/robots.txt` | igual ao anterior |
| `/indexnow-chave.txt` | 200 com a chave pública do IndexNow |
| `/central-tecnica/<inexistente>`, `/cases/<inexistente>` | 404 real (antes: 200 com `noindex`) |
| WhatsApp de Jeferson e Jackson | links `wa.me` corretos (sem enviar mensagem) |
| Triagem, galeria 3D, vídeos, raio-X | funcionando como antes |

Pedir indexação das páginas novas no Search Console e enviar o sitemap no Bing.

## Reverter

- Mudança só de código: `git revert <commit>` na `main` e push (gera novo deploy). Não usar force push.
- Alternativa imediata: na Vercel, promover o deployment anterior (Instant Rollback) enquanto o revert é preparado.
- Conteúdo da biblioteca: para tirar uma pergunta do ar, `pnpm perguntas:revisar --arquivar <ID>` e publicar.
- `public/llms.txt` foi substituído por rota; o revert restaura o arquivo estático junto.
