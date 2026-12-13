# Roadmap — o que falta, em ordem de impacto

Metas de produção, não promessas de posição, citação ou receita.

## P0 — antes ou logo depois do deploy

- [ ] Revisão técnica humana dos 17 blocos "resumo" das fichas (`conteudo-equipamentos.json`).
- [x] Search Console e Bing verificados, sitemaps enviados, IndexNow com 202 (13/12/2026).
- [ ] Pedir indexação no Search Console das 9 páginas restantes quando a cota diária voltar (`EXTERNAL-SETUP.md`).
- [ ] Rodar a bateria completa (`pnpm validacao:final` ou CI) e conferir o domínio real (`RELEASE-AND-ROLLBACK.md`).
- [ ] Corrigir o telefone desativado na lista da Airmed e a duplicata na EVOXX.
- [x] Soft 404 em `/central-tecnica/[slug]` e `/cases/[slug]` inexistentes: resolvido em 13/12/2026 no `src/proxy.ts`, que pergunta a `/api/publicacoes/existe` antes do streaming e reescreve para o 404 do site. Conferir em produção depois do deploy.

## P1 — 30 dias

- [ ] Confirmar a cobertura real (bairros, cidades, CEPs, modalidades) → hub `/regioes` e desbloqueio do grupo 02.
- [ ] Confirmar marcas atendidas → `/marcas-atendidas` e desbloqueio do grupo 03.
- [ ] Confirmar o escopo de manutenção preventiva → `/manutencao-preventiva` (hoje 308) e desbloqueio do grupo 06.
- [ ] Confirmar as políticas comerciais (coleta, transporte, reserva, feriados, documentos fiscais) → publicar a FAQ (cria `/perguntas-frequentes`).
- [ ] Revisar e publicar os grupos 04/05 (orçamento) e 09–12 (autoclave, compressor, vácuo, cadeira).
- [ ] Carregar as 20 pautas da Central como rascunho e publicar as 7 já mapeadas, com autor e revisor reais.
- [ ] Primeiros cases autorizados (meta 3).
- [ ] Equipe técnica: nomes, funções e qualificações autorizadas → página de equipe e autoria dos artigos.
- [ ] Lighthouse/PSI antes e depois em condições comparáveis (`PERFORMANCE-AND-QA.md`).
- [ ] Primeira rodada do benchmark GEO (30 consultas).

## P2 — 60 a 90 dias

- [ ] Grupos 13–25 da biblioteca, por lote, com revisão especializada (raio-X com responsável por proteção radiológica).
- [ ] Central Técnica até 26 e depois 40 pautas revisadas, sem quota artificial.
- [ ] 12 cases autorizados; vídeos técnicos originais com transcrição.
- [ ] Busca interna por equipamento, sintoma e tema quando houver conteúdo publicado que a justifique.
- [ ] Integração de funil do painel (lead qualificado, orçamento, serviço concluído) com a medição, conforme a base legal definida.
- [ ] Benchmark GEO quinzenal com 50 consultas; relatório mensal de GSC/Bing/GA4.

## Não implementado nesta execução (e por quê)

| Item | Motivo |
|---|---|
| Páginas de região, marcas, preventiva, garantia própria, equipe | dados do negócio não confirmados; a garantia ficou como seção de `/orcamento` |
| Publicação de qualquer item da biblioteca, artigo ou case | exige revisão humana real |
| Credencial Airmed no site | listagem existe, mas falta o ok da JB e a lista mostra telefone desativado |
| Busca interna | não há conteúdo publicado que justifique |
| Painel para revisar perguntas | a revisão é por script e versionada em Git; painel exigiria modelo Prisma e migração |
| Script de taxas do benchmark GEO | interrompido nesta execução; as fórmulas estão em `GEO-QUERY-BENCHMARK.md` |
| Medição Lighthouse/PSI | cota da API pública esgotada; ver `PERFORMANCE-AND-QA.md` |
