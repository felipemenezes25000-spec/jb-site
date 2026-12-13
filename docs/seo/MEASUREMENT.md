# Medição — eventos, funil e privacidade

O site funciona sem analytics. Nada sai antes do "sim" no aviso de medição (`src/components/analytics/medicao.tsx`); tudo passa por `medir()` (`src/lib/analytics/cliente.ts`), que confere o consentimento a cada chamada, aplica a lista de permissão de campos e descarta texto que pareça dado pessoal (`src/lib/analytics/taxonomia.ts`).

## Correção de 13/12/2026

O Titan anunciava o funil com `CustomEvent("jb:analytics")`, mas nenhum código ouvia esse evento. `src/lib/analytics/ponte-titan.ts` passa a traduzi-lo para a taxonomia e chamar `medir()`. O clique no WhatsApp **não** passa pela ponte: ele já é medido pelo ouvinte de `data-whatsapp` (GA4 `whatsapp_click`, Google Ads `conversion`, Meta `Contact`), e contar duas vezes inflaria a conversão. O rastreamento interno do Titan também deixou de ter os números de WhatsApp fixos no código.

## Dicionário

| Evento sugerido no prompt | Evento real (GA4) | Origem | Campos |
|---|---|---|---|
| `equipment_page_view` | `page_view` (rota) | `RastreamentoDePaginas` | rota normalizada; campanha só no primeiro |
| `triage_started` | `triage_started` | ponte Titan | `etapa` (origem: site, equipamento, simulador, infraestrutura) |
| `equipment_selected` | `equipment_selected` | ponte Titan | `categoria` (slug), `etapa` (catálogo, menu, destaque, triagem) |
| `symptom_selected` | — | — | não medido: o sintoma é texto da triagem e fica no navegador |
| `triage_completed` | `triage_completed` | ponte Titan | `categoria`, `etapa` |
| — | `equipment_filter_used` | ponte Titan | `resultado` (grupo do catálogo) ou `etapa=busca` |
| — | `infrastructure_quote_requested` | ponte Titan | `etapa=triagem` |
| — | `downtime_calculated` | ponte Titan (`simulator_used`) | — |
| `whatsapp_clicked` | `whatsapp_click` + Ads `conversion` + Meta `Contact` | `data-whatsapp` | `etapa` (posição), `categoria` (equipamento), `fonte/meio/campanha` |
| `phone_clicked` | `phone_click` | ponte Titan | — |
| — | `email_click` | ponte Titan | — |
| `technical_visit_requested`, `qualified_lead`, `quote_sent`, `quote_approved`, `service_completed`, `revenue` | (`quote_opened`, `quote_approved`, `maintenance_scheduled` existem na taxonomia, lado servidor) | painel/CRM | **não integrados ao GA4**: dependem de decisão sobre importação offline e base legal |
| — | `web_vital` (LCP, INP, CLS) | `useReportWebVitals` | rota, métrica, valor, tipo de ponteiro |

Clique no WhatsApp é **intenção de contato**, não conversa, lead nem venda.

## Nunca enviado

Nome, telefone, e-mail, CPF/CNPJ, número de série, marca e modelo digitados, texto livre da triagem, mensagem do WhatsApp, dado de paciente, URL com token (`/avaliar/*` não gera PageView).

## Validação

- Automática: `tests/unitarios/ponte-titan.test.ts`, `analytics-taxonomia.test.ts`, `medicao-de-anuncios.test.ts`; E2E de consentimento em `tests/e2e-assistencia/site-atual.spec.ts` (exige destinos de medição no banco do teste: `pnpm validacao:final`).
- Manual, pendente: GA4 DebugView com consentimento aceito, conferindo `triage_started` → `triage_completed` → `whatsapp_click` numa sessão de teste.
- Configurações externas: ver `EXTERNAL-SETUP.md` (GA4 sem page_view automático duplicado; Meta sem correspondência avançada automática).

## Atribuição

UTMs limpas e `gclid/gbraid/wbraid` são guardados em sessão e seguem no primeiro PageView e no clique no WhatsApp. Tráfego direto não é "IA": referência de assistentes pode chegar sem origem, então a atribuição de IA é incompleta e deve ser lida com o benchmark GEO.
