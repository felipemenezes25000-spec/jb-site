# Plano de conteúdo — páginas, biblioteca de 270 perguntas e Central Técnica

Situação em 13/12/2026: **nenhum artigo, case ou pergunta da biblioteca está publicado.** Tudo o que existe abaixo é infraestrutura, minuta ou pauta.

## 1. O que já está no site

| Superfície | Conteúdo | Estado |
|---|---|---|
| Home | H1 com intenção, catálogo, processo, infraestrutura, simulador, sobre, FAQ | no ar |
| 17 fichas de equipamento | intro, sintomas, nota, avaliação, 2 FAQs próprias + 3 gerais | no ar |
| 17 fichas — bloco "resumo" | resposta direta, sinais que pedem avaliação, quando interromper o uso (`src/components/titan/conteudo-equipamentos.json`) | **minuta escrita pelo agente; revisão técnica humana pendente** antes do deploy ou logo depois dele |
| `/sobre`, `/contato`, `/orcamento`, `/infraestrutura-odontologica`, `/assistencia-autorizada-evoxx` | só fatos já publicados (termos, regras de orçamento, infraestrutura, lista EVOXX, painel) | novas |

## 2. Biblioteca editorial (Q001–Q250 + FAQ01–FAQ20)

Fonte: `D:\JB_SUPER_PROMPT_ADICIONAL_250_PERGUNTAS_20_FAQ_SEO_AEO_GEO.md` (minutas do dono). Inventário: `src/conteudo/perguntas-editoriais.json`. Planilha de revisão: `docs/seo/PERGUNTAS-REVISAO.csv`.

| Estado na importação | Itens | Significado |
|---|---:|---|
| `draft` | 62 | sem afirmação a confirmar; falta revisão editorial e aprovação |
| `needs_business_validation` | 33 | cita região, marca, política comercial ou fonte interna sem confirmação |
| `needs_technical_review` | 175 | assunto técnico; exige revisor e fonte |
| `approved` / `published` | 0 | — |

Bloqueios mais comuns: política comercial não confirmada (15), `/regioes` inexistente (10), `/manutencao-preventiva` inexistente (10), destino Central Técnica (10, vira artigo), cobertura regional (9), `/marcas-atendidas` inexistente (9), marca sem confirmação (5), fonte interna citada (4), Airmed sem ok do dono (3).

### Fluxo

```
pnpm perguntas:importar <arquivo.md>       # idempotente; nunca sobrescreve aprovado
pnpm perguntas:revisar                     # resumo
pnpm perguntas:revisar --resolver Q011 --nota "quem confirmou o quê e quando"
pnpm perguntas:revisar --aprovar Q001 --revisor "Nome real" [--fonte URL]
pnpm perguntas:revisar --publicar Q001
pnpm perguntas:revisar --validar           # roda também como teste unitário
```

Publicação exige: resposta aprovada sem marcador interno, revisor identificado, data real (nunca futura), zero bloqueio, fonte registrada para conteúdo técnico, rota que publica perguntas. O item publicado aparece como H3 com âncora (`/autoclave#<ancora>`) na rota de destino; a FAQ comercial cria `/perguntas-frequentes`. Nada disso gera página por pergunta.

### Mapa de destino

| Grupos | Destino | Situação |
|---|---|---|
| 01 | `/` | rota existe |
| 02 | `/regioes` | **não existe**: precisa da lista de cobertura |
| 03 | `/marcas-atendidas` (Q021 → `/assistencia-autorizada-evoxx`) | **não existe**: precisa da lista de marcas confirmadas |
| 04, 05 | `/orcamento` | rota existe |
| 06 | `/manutencao-preventiva` | **não existe** (hoje 308 para `/#equipamentos`): precisa do escopo de preventiva |
| 07 | Central Técnica | vira artigo assinado e revisado |
| 08 | `/infraestrutura-odontologica` | rota existe |
| 09–25 | ficha do equipamento correspondente | rotas existem |
| FAQ | `/perguntas-frequentes` | criada quando houver FAQ publicada |

## 3. Central Técnica — 40 pautas do prompt × 20 pautas já existentes

As 20 pautas de `scripts/pautas-central-tecnica.ts` entram como rascunho, sem autor, revisor ou data (`pnpm pautas:prever` / `pnpm pautas:carregar`, que só grava com `--aplicar` e exige o banco certo). O fluxo de artigo já existe: `rascunho → em_revisao → publicado → arquivado`, com autor e revisor obrigatórios.

| Nº | Pauta do prompt | Já existe como |
|---:|---|---|
| 1 | Autoclave não pressuriza | `autoclave-nao-pressuriza` |
| 2 | Autoclave não esquenta | `autoclave-nao-aquece` |
| 3 | Instrumentos saem molhados | — (nova) |
| 4 | Vazamento de vapor | `autoclave-vazando-vapor` |
| 5 | Custo da manutenção de autoclave | `orcamento-de-manutencao-de-autoclave` |
| 6 | Preventiva em autoclaves | parcial: `quando-trocar-a-guarnicao-da-autoclave` |
| 7 | Autoclave parou durante o ciclo | — |
| 8 | Consertar ou comprar autoclave nova | `reparar-ou-substituir-um-equipamento` (geral) |
| 9 | Como escolher assistência de autoclaves | — |
| 10 | Sinais de desgaste em autoclaves | parcial: guarnição |
| 11 | Compressor não mantém pressão | `compressor-nao-mantem-pressao` |
| 12 | Compressor com ruído | `compressor-odontologico-com-ruido-incomum` |
| 13 | Compressor liga e desliga | — |
| 14 | Água na linha de ar | `agua-na-linha-do-compressor` |
| 15 | Custo de conserto de compressor | — |
| 16 | Preventiva do compressor | parcial: `calendario-de-manutencao-preventiva` |
| 17 | Como escolher compressor | `dimensionamento-de-compressor-para-a-clinica` |
| 18 | Com óleo ou sem óleo | — |
| 19–23 | Cadeira: não sobe/desce, vazamento, pedal, custo, quando substituir | — |
| 24 | Refletor não funciona | — |
| 25 | Equipo com perda de pressão | — |
| 26 | Bomba de vácuo perdeu sucção | `bomba-de-vacuo-perdeu-forca` |
| 27 | Problemas em bombas de vácuo | parcial: `succao-odontologica-com-desempenho-reduzido` |
| 28 | Preventiva da sucção | — |
| 29–30 | Peças de mão: potência, quando manter | — |
| 31–34 | Fotopolimerizador, seladora, destilador, cuba | — |
| 35 | Planejamento hidráulico do consultório | — (ligar à `/infraestrutura-odontologica`) |
| 36 | Histórico de manutenção | `historico-dos-equipamentos-da-clinica` |
| 37 | Checklist de preventiva | `calendario-de-manutencao-preventiva` |
| 38 | Custo de equipamento parado | `quanto-custa-um-equipamento-parado` |
| 39 | Reduzir interrupções | — |
| 40 | Preventiva ou corretiva | — |

Pautas existentes de compra (`autoclave-12-ou-21-litros`, `novo-ou-seminovo-como-comparar`, `checklist-antes-de-comprar-autoclave`, `como-avaliar-equipamento-odontologico-seminovo`) vêm da época da loja: revisar se ainda servem à assistência antes de publicar.

### Briefing mínimo de cada artigo

Intenção e pergunta principal; slug; serviço relacionado (ficha); perguntas da biblioteca que ele aprofunda (IDs); fontes primárias a consultar (manual do modelo, norma vigente — sem URL inventada); risco (alto para pressão, vapor, radiação e eletricidade); autor e revisor reais; CTA para a ficha. **Nunca** instrução de abrir equipamento, aliviar pressão, contornar intertravamento ou testar em paciente.

## 4. Lote inicial sugerido

1. Revisão técnica dos 17 blocos "resumo" das fichas (um técnico, uma tarde).
2. FAQ01–FAQ20: resolver as políticas comerciais citadas (coleta, reserva, feriados, transportadora) e publicar as que estiverem confirmadas.
3. Grupos 04/05 (`/orcamento`) e 09–12 (autoclave, compressor, vácuo, cadeira): revisor técnico + fonte por modelo.
4. Artigos 1, 2, 4, 11, 12, 14, 26 (pautas já escritas como rascunho) — revisão e publicação.
