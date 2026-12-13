# Fonte única da empresa e dados estruturados

## Fonte única

`src/lib/empresa-publica.ts` traduz as configurações do painel (`configuracoesPublicas`, que volta a `SETTING_DEFAULTS` quando o banco falha) para o que o site publica:

| Campo | Origem no painel | Regra |
|---|---|---|
| Nome | `empresa_nome` | padrão "JB Soluções Odontológicas" |
| Atendentes (WhatsApp) | `whatsapp(_nome)`, `whatsapp_alternativo(_nome)` | só número válido e não repetido; E.164 sem `+` para o `wa.me` |
| Horário | `horario` | texto livre no site; vira `OpeningHoursSpecification` só se a leitura for inequívoca |
| Endereço | `endereco_*` | publicado só com logradouro e cidade |
| Área | `area_atendimento` | na falta, "{cidade} e região" |
| Desde | `empresa_desde` | só ano de 4 dígitos |
| E-mail | `email` | só formato válido |
| Redes | `facebook`, `instagram`, `linkedin`, `youtube` | só URL http(s) → `sameAs` |
| Credenciais | `credenciais-de-marca.ts` | só com fonte https oficial do fabricante |

Quem usa: home, 17 fichas, páginas institucionais e legais (Titan), JSON-LD, `llms.txt`. Campo vazio **some**; não aparece "TODO", "null" nem horário presumido (testes em `tests/unitarios/empresa-publica.test.ts` e `seo-site-publico.test.ts`).

## Grafo

Toda página do Titan publica um `@graph` com:

| Nó | `@id` | Observação |
|---|---|---|
| `LocalBusiness` | `{origem}/#jb` | único em todo o site; `Organization` e `LocalBusiness` antigos (`#organizacao`, `#local`) saíram de `seo.ts` |
| `WebSite` | `{origem}/#site` | `publisher` → `#jb` |
| `WebPage` (ou `AboutPage`/`ContactPage`) | `{url}#pagina` | `isPartOf` site, `primaryImageOfPage`, `breadcrumb` ou `about` |
| `BreadcrumbList` | `{url}#trilha` | termina na própria URL |
| `Service` (fichas) | `{url}#servico` | `provider` → `#jb`; a `WebPage` aponta `about` para ele |
| `Service` (infraestrutura) | `/infraestrutura-odontologica#servico` | referenciado também na home |
| `FAQPage` | `{url}#duvidas` | só perguntas visíveis no accordion da página |

`LocalBusiness` traz `OfferCatalog` com os 18 serviços (17 equipamentos + infraestrutura), `knowsAbout`, `contactPoint` por atendente, `openingHoursSpecification`, `address`, `foundingDate` e `sameAs` (Facebook oficial).

**Não publicado de propósito:** `AggregateRating`, `Review`, `Offer` com preço, `priceRange`, `geo`/coordenadas, `Dentist`, `hasCredential` (válido em `Organization`, mas a credencial já está visível e linkada à fonte; marcação extra sem ganho de exibição), `VideoObject` (os vídeos do site são ilustrações 3D decorativas).

A biblioteca de 270 perguntas **não** vira `FAQPage`: perguntas publicadas aparecem como H3 na página de destino; só a página `/perguntas-frequentes` (quando existir) usa `FAQPage`, com as perguntas visíveis. Desde 2026 o Google não exibe resultado enriquecido de FAQ (verificado na documentação em 13/12/2026); a marcação fica como semântica.

## Validação

- Automática: JSON-LD parseável, `@id` únicos por página, uma JB só, URLs absolutas da origem, sem campo vazio, FAQ igual ao visível, trilha numerada (`tests/unitarios/seo-site-publico.test.ts`).
- Externa (pendente, manual): Schema Markup Validator e Rich Results Test nas URLs de produção depois do deploy. Schema válido não garante resultado enriquecido nem citação em IA.
