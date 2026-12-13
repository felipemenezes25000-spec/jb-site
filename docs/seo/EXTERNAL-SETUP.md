# Configurações externas pendentes

Nenhuma destas ações foi executada pelo agente: todas dependem de conta, acesso ou decisão do dono.

| Ferramenta | Passo a passo | Como validar |
|---|---|---|
| **Google Search Console** | Propriedade de domínio `jbsolucoesodontologicas.com.br` (verificação por DNS TXT). Enviar `https://www.jbsolucoesodontologicas.com.br/sitemap.xml`. Inspecionar `/`, `/autoclave`, `/compressor`, `/sobre`, `/infraestrutura-odontologica` e pedir indexação das páginas novas. | Relatório de páginas sem erro; sitemap "Sucesso" |
| **Bing Webmaster Tools** | Importar do Search Console ou verificar por DNS. Enviar o sitemap. Conferir os relatórios de desempenho e, se disponíveis na conta, os de citações em IA (Copilot). | Sitemap processado; URLs no índice |
| **IndexNow** (opcional) | Gerar uma chave (8–128 caracteres: letras, números, hífen) e criar `INDEXNOW_KEY` na Vercel (Production). Depois do deploy, `https://www…/indexnow-chave.txt` deve responder a chave. Avisar só URLs novas ou alteradas: `INDEXNOW_KEY=… pnpm indexnow --sitemap` (prévia) e `--enviar`. | Resposta 200/202 do `api.indexnow.org` |
| **GA4** | Fluxo da web → Medição otimizada → Visualizações de página: desmarcar "mudanças com base no histórico do navegador" (o site já envia `page_view`). Marcar `whatsapp_click` como evento-chave. Registrar `triage_started`, `triage_completed`, `equipment_selected` como dimensões/explorações. | DebugView com consentimento aceito |
| **Meta Events Manager** | Correspondência avançada automática **desligada**. | Eventos `PageView` e `Contact` sem parâmetros de formulário |
| **Google Perfil da Empresa / Bing Places / Apple Business** | Ver `LOCAL-SEO.md`. | NAP igual ao do site |
| **Domínio (Vercel)** | `http://jbsolucoesodontologicas.com.br` hoje faz dois saltos (→ `https://` sem www → `https://www`). Se o painel de domínios permitir, redirecionar o apex direto para `https://www` em um salto. | `curl -I http://jbsolucoesodontologicas.com.br/` → 308 para `https://www…/` |
| **Fabricantes** | Airmed: atualizar o telefone (tirar o fixo desativado). EVOXX: unificar as duas entradas. | Listas oficiais conferidas |
| **Schema / Rich Results** | Depois do deploy, validar `/`, `/autoclave`, `/sobre`, `/assistencia-autorizada-evoxx` no Schema Markup Validator. | Sem erro; avisos documentados |
| **Robôs de IA** | Política atual: `User-agent: *` libera tudo menos rotas privadas — inclui `OAI-SearchBot`, `PerplexityBot`, `GPTBot` e `Google-Extended`. Bloquear treino (GPTBot, Google-Extended) é decisão do dono; se quiser, acrescentar grupos próprios em `src/app/robots.ts` repetindo os `Disallow` das rotas privadas. | `robots.txt` em produção |
