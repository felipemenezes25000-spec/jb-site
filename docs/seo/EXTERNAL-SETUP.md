# Configurações externas

## Feito em 13/12/2026 (conta Google e Microsoft do dono, felipemenezes25000@gmail.com)

| Ferramenta | O que foi feito | Situação |
|---|---|---|
| Google Search Console | Propriedade **prefixo de URL** `https://www.jbsolucoesodontologicas.com.br/`, verificada pela metatag `google-site-verification` (layout raiz). Sitemap `sitemap.xml` enviado. Reindexação da home solicitada. | `/sobre` e as demais: cota diária de pedidos de indexação excedida na conta; seguem pelo sitemap. Pedir de novo nos próximos dias: `/sobre`, `/contato`, `/orcamento`, `/infraestrutura-odontologica`, `/assistencia-autorizada-evoxx`, `/autoclave`, `/compressor`, `/cadeira-odontologica`, `/bomba-de-vacuo` |
| Bing Webmaster Tools | Site `https://www.jbsolucoesodontologicas.com.br/` adicionado e verificado pela metatag `msvalidate.01`. Sitemap enviado (em processamento). | ok |
| IndexNow | Chave pública em `src/lib/indexnow.ts`, servida em `/indexnow-chave.txt`. As 25 URLs do sitemap enviadas (`pnpm indexnow --sitemap --enviar`): resposta **202 Accepted**. | ok; reenviar só URLs que mudarem |

Não removam as duas metatags do `src/app/layout.tsx`: elas mantêm as propriedades verificadas. Propriedade de **domínio** (cobre http, sem www e subdomínios) exige registro TXT no DNS do Registro.br, que só o dono acessa.

## Pendentes

| Ferramenta | Passo a passo | Como validar |
|---|---|---|
| **Google Search Console** | Pedir indexação das 9 páginas listadas acima quando a cota voltar (cerca de 10 por dia). Opcional: propriedade de domínio por TXT no Registro.br. Acompanhar Páginas e Sitemaps. | Sitemap "Sucesso"; páginas indexadas |
| **Bing Webmaster Tools** | Acompanhar o processamento do sitemap; relatórios de desempenho e de IA (Copilot), se disponíveis. | URLs no índice |
| **GA4** | Fluxo da web → Medição otimizada → Visualizações de página: desmarcar "mudanças com base no histórico do navegador" (o site já envia `page_view`). Marcar `whatsapp_click` como evento-chave. Registrar `triage_started`, `triage_completed`, `equipment_selected` como dimensões/explorações. | DebugView com consentimento aceito |
| **Meta Events Manager** | Correspondência avançada automática **desligada**. | Eventos `PageView` e `Contact` sem parâmetros de formulário |
| **Google Perfil da Empresa / Bing Places / Apple Business** | Ver `LOCAL-SEO.md`. | NAP igual ao do site |
| **Domínio (Vercel)** | `http://jbsolucoesodontologicas.com.br` hoje faz dois saltos (→ `https://` sem www → `https://www`). Se o painel de domínios permitir, redirecionar o apex direto para `https://www` em um salto. | `curl -I http://jbsolucoesodontologicas.com.br/` → 308 para `https://www…/` |
| **Fabricantes** | Airmed: atualizar o telefone (tirar o fixo desativado). EVOXX: unificar as duas entradas. | Listas oficiais conferidas |
| **Schema / Rich Results** | Depois do deploy, validar `/`, `/autoclave`, `/sobre`, `/assistencia-autorizada-evoxx` no Schema Markup Validator. | Sem erro; avisos documentados |
| **Robôs de IA** | Política atual: `User-agent: *` libera tudo menos rotas privadas — inclui `OAI-SearchBot`, `PerplexityBot`, `GPTBot` e `Google-Extended`. Bloquear treino (GPTBot, Google-Extended) é decisão do dono; se quiser, acrescentar grupos próprios em `src/app/robots.ts` repetindo os `Disallow` das rotas privadas. | `robots.txt` em produção |
