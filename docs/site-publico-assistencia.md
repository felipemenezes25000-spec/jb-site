# Site público JB — assistência técnica

> Fonte curta de verdade para o produto público atual.  
> Atualizado em 06/11/2026.

## Decisão de produto

O site público da **JB Soluções Odontológicas é assistência técnica, e só isso**.

A antiga superfície de comércio não faz parte do produto público atual. Catálogo, carrinho, checkout, comparação, frete e páginas comerciais removidas não devem reaparecer por conveniência de implementação. As URLs antigas respondem `410 Gone` em `src/proxy.ts`.

O banco e o backoffice podem manter histórico/modelos que ainda sejam necessários à operação. Isso não autoriza reintroduzir e-commerce no frontend público.

## Objetivo da experiência

A principal jornada é:

**anúncio ou busca → intenção confirmada → equipamento/sintoma → Jeferson ou Jackson → WhatsApp**

A interface deve transmitir assistência técnica especializada, engenharia, organização e confiança. O site não deve parecer marketplace, template de clínica nem landing page genérica de WhatsApp.

## Princípios não negociáveis

- Mobile-first, com atenção especial a `320`, `360`, `390` e `430px`.
- Desktop desenhado de verdade, com composição própria em `1440` e `1920px`.
- Jeferson e Jackson permanecem disponíveis como opções explícitas de atendimento.
- A mensagem do WhatsApp pode ser preparada pelo site, mas a pessoa sempre revisa e envia dentro do WhatsApp.
- Triagem não é diagnóstico. Ela organiza marca, modelo, sintoma e situação quando essas informações são fornecidas.
- Não inventar prazo, preço, garantia, urgência, número de clientes, nota, avaliação ou resultado.
- Não prometer que um atendimento será na clínica ou na bancada antes de a equipe definir a necessidade.
- Não ensinar desmontagem, abertura, teste de componente, liberação de pressão ou bypass de proteção de equipamento.
- Credenciais públicas precisam ser verificáveis. A autorização EVOXX deve apontar para a lista oficial do fabricante.
- Movimento é acabamento, nunca requisito para usar a interface. `prefers-reduced-motion` deve continuar respeitado.
- Performance faz parte do design: evitar prefetch, preload, animação e JavaScript que não contribuam para a jornada atual.
- Admin/backoffice não herda a direção de arte cinematográfica do site público.

## Marca e direção visual

- Fundo predominante branco/off-white.
- Grafite quase preto para estrutura e contraste.
- Vermelho JB `#E0141B` como sinal de marca e ação, não como preenchimento indiscriminado.
- Tipografia grande e editorial, com comprimento de leitura controlado.
- Imagens de equipamento e bancada devem reforçar contexto técnico, não criar afirmações documentais sobre quem aparece na foto.
- Microinterações curtas e funcionais. Evitar loops decorativos permanentes, especialmente em touch.

## Home

A home deve continuar priorizando:

1. status real de atendimento;
2. promessa principal — equipamento parou / JB assume a triagem;
3. provas objetivas;
4. Jeferson e Jackson;
5. diagnóstico em 3 toques;
6. fotografia técnica, com o raio-X da bancada;
7. portfólio de equipamentos atendidos — a grade é a única lista de equipamentos da home; o cartão aberto leva também à landing do equipamento, quando ela existe. Antes dela, a faixa com os nomes dos equipamentos atravessando a tela (moldura `aria-hidden`, não lista);
8. infraestrutura hidráulica e de esgoto, com visita técnica antes do orçamento;
9. impacto potencial de parada, apresentado como cenário e não previsão;
10. processo;
11. clínica ou bancada;
12. autoridade baseada em fatos;
13. FAQ (com a pergunta de infraestrutura no fim);
14. fechamento com WhatsApp.

No mobile, ação e triagem vêm antes da fotografia quando isso reduz fricção.

O cabeçalho da home leva Equipamentos, Infraestrutura, Como funciona, Todas as marcas, Dúvidas e Contato. Entre 1024 e 1279px, "Contato" sai do menu (continua no rodapé e nos dois WhatsApps do cabeçalho) e o selo "Assistência técnica odontológica" só aparece a partir de 1440px: nenhum atalho quebra linha.

## Portfólio de equipamentos

Dados em `src/lib/portfolio-assistencia.ts`; grade em `src/components/site/grade-equipamentos.tsx`.

- Cartão fechado é **foto + nome do tipo de equipamento**, e nada mais: sem modelo, capacidade, ficha, preço, marca em destaque ou descrição. Um "+" discreto no canto indica que abre.
- O toque abre, dentro do cartão, Jeferson e Jackson com a mensagem "Olá, JB! Vim pelo site e preciso de assistência e manutenção para {equipamento}." — e "Ver página" quando o equipamento tem landing. Sem landing, não se inventa uma. Esc fecha e devolve o foco; um cartão aberto por vez.
- 17 tipos, mais "Outro equipamento" sempre no fim. Filtros por área (Esterilização, Ar e sucção, Consultório, Clínico e laboratório) só encurtam a lista; tudo vem no HTML do servidor.
- Sem filtro, o celular começa com os 7 equipamentos que têm landing + "Outro" (4 fileiras) e o tablet com 8 + "Outro" (3 fileiras); "Ver todos os 17 equipamentos" mostra o resto e leva o foco ao primeiro cartão revelado. O desktop (6 colunas a partir de 1024px) mostra tudo.
- Fotos em `public/site/equip/portfolio/<slug>.webp`, todas no mesmo quadro: 1000×1000, fundo branco, produto centrado com o mesmo tamanho percebido, 8–35 KB. Elas somem no quadro com `mix-blend-multiply` — por isso **nada colorido pode ficar atrás do produto** (um brilho vermelho deixava o tanque branco do compressor translúcido).
- Origem: fotos da linha EVOXX enviadas pela JB e recortes do portfólio técnico de 2013. Adesivo de fabricante legível no cartão ou na landing foi apagado da foto (o "EVOXX 40L" do tanque, o adesivo do equipo): a JB conserta todas as marcas, e a foto ilustra o tipo.
- A triagem da abertura, a grade e as landings usam a mesma foto (`imagemDoEquipamento`).

## Infraestrutura hidráulica e de esgoto

A JB prepara e executa a estrutura hidráulica e de esgoto necessária para instalar ou adequar consultórios e equipamentos. A regra comercial não muda: **contato → visita técnica no local → levantamento → orçamento**. A seção (`#infraestrutura`) mostra essa linha do tempo, o aviso "Orçamento só depois da visita técnica" e Jeferson/Jackson com a mensagem de visita. Nunca publicar preço, valor fechado, prazo ou escopo sem vistoria. A mesma regra está na pergunta das Dúvidas da home e no rodapé.

## Marcas, autorizadas e revendas

`src/lib/credenciais-de-marca.ts` separa três listas que não se misturam: **marca atendida**, **assistência autorizada** e **revenda autorizada**. "Autorizada" só é publicada com `fonte` oficial do fabricante em https (`autorizacoesVerificaveis`); marca atendida nunca vira selo. Hoje: EVOXX como assistência autorizada, com a lista oficial. O levantamento das outras marcas entra ali, na categoria certa, quando chegar com comprovação.

Uma prova aparece uma vez por trecho da página. Selo sobre foto que repete a faixa logo abaixo ("todas as marcas", "orçamento antes da troca") sai, na home e nas landings.

## Landings de equipamento

Rotas atuais:

- `/autoclave`
- `/compressor`
- `/cadeira-odontologica`
- `/bomba-de-vacuo`
- `/seladora`
- `/destilador`
- `/lavadora-ultrassonica`

Cada landing precisa:

- repetir imediatamente a intenção do anúncio/busca;
- colocar nome do equipamento no H1;
- permitir selecionar o sintoma sem tornar isso obrigatório — e, depois dele, a situação da clínica e a cidade, também opcionais;
- carregar equipamento, sintoma, situação e cidade na mensagem do WhatsApp (e na barra do celular);
- ter os dois atendentes na primeira dobra do celular: o parágrafo de impacto só aparece a partir do tablet;
- manter Jeferson e Jackson;
- apresentar cuidados apenas de segurança e observação externa;
- usar metadata/canonical/OG específicos;
- evitar saídas desnecessárias no cabeçalho;
- manter links para outros equipamentos como navegação secundária, sem competir com a conversão principal;
- não repetir no FAQ a pergunta geral que a pergunta do equipamento já responde: a de marca do equipamento (`tema: "marcas"`) toma o lugar de "Vocês atendem todas as marcas?".

## Conteúdo e confiança

Superfícies públicas complementares:

- `/central-tecnica`
- `/central-tecnica/[slug]`
- `/cases`
- `/cases/[slug]`
- `/privacidade`
- `/termos`
- `/avaliar/[token]` — sempre privada do índice e sem barra fixa de conversão.

Central Técnica e cases não podem publicar conteúdo fictício para preencher espaço. Autor, revisor, diagnóstico, fontes, autorização e datas só aparecem quando existem de verdade.

## Medição

O site funciona integralmente sem analytics.

Medição só ocorre depois de consentimento. O clique no WhatsApp pode registrar posição, equipamento, rota e origem de campanha permitida, mas nunca texto livre digitado pela pessoa.

UTMs e identificadores de campanha podem ser preservados em sessão para atribuição após navegação interna, sem transformar armazenamento em envio de dados antes do consentimento.

Depois do consentimento, GA4 e Meta recebem `PageView` explícito na rota inicial e nas navegações internas do App Router. Query string arbitrária não entra nesse evento: o primeiro `PageView` de cada aba leva só a campanha, por lista de permissão (`utm_*` limpas e o `gclid`/`gbraid`/`wbraid` do Google), porque sem ela o GA4 atribui toda visita paga a "direto". As rotas com token pessoal (`/avaliar/*`) não geram `PageView`. O clique no WhatsApp continua sendo tratado como **intenção de contato**, não como conversa ou atendimento concluído: GA4 recebe `whatsapp_click`, o Google Ads recebe `conversion` com `send_to` explícito e a Meta recebe `Contact` com `content_category` = equipamento e `content_name` = `whatsapp:<posição do CTA>`.

O pixel da Meta sobe com `disablePushState` (sem o `PageView` automático a cada `pushState`, que duplicaria a contagem) e `autoConfig` desligado (sem coleta automática de texto de botão e metadado).

**Configuração fora do código (pendência externa):** no GA4, em *Fluxos de dados → Medição otimizada → Visualizações de página*, desmarque "Mudanças de página com base em eventos do histórico do navegador". O site já envia o `page_view` de cada navegação; com a opção ligada, o GA4 somaria um segundo automático. No Events Manager da Meta, a "correspondência avançada automática" deve ficar desligada para o pixel não ler campos de formulário.

## Peças de impacto (06/11/2026)

O dono pediu "o site mais fora da curva do segmento", com muito efeito, no celular e no computador. A resposta respeita tudo o que está acima — vermelho/branco/grafite, nenhuma biblioteca de animação, nada em laço, movimento reduzido, Jeferson e Jackson — e tira o espanto de três fontes: a **chegada** (uma vez), a **rolagem** (a mão manda) e o **mouse** (só computador). Movimento em `site.css` (seção "Peças de impacto"), desenho em `acabamento.css`, cada um na seção da sua peça.

- **Título que se conserta** (`TituloConserto`, home e landings): "Equipamento parou?" chega com as palavras tortas e encaixa com um tranco curto quando "A JB assume daqui." sobe. Só `transform` — o título é o LCP e aparece pintado (torto, mas legível) desde o primeiro quadro. As palavras são `span`s com os espaços entre elas: `textContent` e leitor de tela continuam iguais. Cada palavra é uma peça inteira (`inline-block`) e **não quebra**: título novo precisa caber palavra por palavra em 320px e em 1024px.
- **Raio-X** (`CamadasRaioX` + `plantaDaFoto`): uma faixa grafite atravessa a foto e, dentro dela, aparecem os traços do próprio equipamento. Os traços são gerados da foto real por `node scripts/gerar-raiox.mjs` (Sobel, branco sobre transparente, em `public/site/raiox/`) — **foto nova ou trocada exige rodar o script**; `tests/unitarios/raio-x.test.ts` reprova planta faltando. Abertura da home e das landings: no computador passa uma vez na chegada e ganha uma lente que segue o mouse; no celular passa quando a foto cruza o meio da tela. Cartões da grade: no hover (ou foco de teclado) no computador, com a rolagem no celular. A faixa anda por `transform` e a planta recua na mesma medida dentro dela: nada é repintado quadro a quadro.
- **Equipamentos atravessando a tela** (`FaixaDeRolagem`): duas fileiras de nomes enormes, uma para cada lado, amarradas à rolagem (`view()`). Parou de rolar, parou de andar — não é marquise. Vazado com `paint-order: stroke fill` (o miolo branco cobre as costuras da fonte variável). O contorno é o que se lê, então ele tem contraste de texto grande: `graf-450` (3,39:1) com pelo menos 0,034em. O axe 4.13 só usa a cor do contorno a partir de 0,03em; abaixo disso mede o miolo branco (1:1) e reprova — foi o que aconteceu com a primeira versão, de grafite a 18%.
- **Cano que enche** (infraestrutura): cada trecho da linha do tempo enche de vermelho com a rolagem e acende o ícone seguinte. Sem suporte, o cano aparece cheio.
- **Números das etapas** ("Como funciona"): "01…04" enormes e vazados, andando mais devagar que a página.
- **Luz da chamada final**: brilho vermelho atrás do cartão, que cresce enquanto a seção sobe.
- **Mouse** (`EfeitosDoPonteiro`, um ouvinte só no documento, só com `hover: hover` e `pointer: fine`): a malha da abertura acende em vermelho em volta do mouse; a borda dos cartões (grade, etapas, "Por que a JB") acende perto dele; os botões de WhatsApp puxam poucos pixels na direção do mouse e um brilho atravessa uma vez no hover. Rodapé, erro e a barra do celular ficam de fora.
- **Filtros da grade** deslizam os cartões para o lugar novo pela View Transitions API (`document.startViewTransition`); os nomes de transição só existem durante a troca. Sem suporte ou com movimento reduzido, a troca é instantânea.
- **Cabeçalho** ganha fundo firme e sombra nos primeiros 160px de rolagem (`scroll(root)`).
- **1024px**: o título da home tinha folga de 5px; a faixa 1024–1279 ganhou fonte um pouco menor, porque o Chromium do Linux desenha a Bricolage até 6% mais larga.

Guardas: movimento reduzido tira a passada do scanner, o ímã e toda animação de rolagem (a lente fica: ela só acompanha a mão); cores forçadas escondem scanner, faixa, malha acesa e bordas acesas; impressão esconde scanner e faixa e desliga as animações com `both`. A legenda da foto da abertura fica acima do scanner (`z-[6]`).

## Performance

- Nada em laço infinito: sem marquise, blob flutuante, borda girando ou foto "respirando". Movimento automático de mais de cinco segundos sem pausa é o que a WCAG 2.2.2 pede para evitar, e custa compositor sem informar nada. Movimento amarrado à rolagem não é automático: anda só enquanto a pessoa rola.
- As plantas do raio-X são imagens pré-geradas e `lazy` (10–27 KB cada, 68 KB a da bancada): o celular não roda filtro nenhum.
- O site público não carrega biblioteca de animação: transições da triagem são CSS, e as folhas do Motion System do painel entram só pelo layout do admin.
- Não pré-carregar imagem que não disputa a primeira dobra no mobile.
- Não fazer prefetch automático de listas de landings quando isso concorre com a jornada principal.
- Imagens abaixo da dobra permanecem lazy por padrão.
- Uma única marca prioritária no header; evitar imagens duplicadas por breakpoint.
- O site de assistência usa sua própria coreografia e não deve receber aura/tilt/reveal da antiga vitrine comercial.
- Folhas específicas do e-commerce removido não devem voltar ao bundle global.

## CSS do site público

Duas folhas, importadas pelo layout do grupo `(site)`:

- `site.css` — movimento: revelação por rolagem, troca de passo da triagem, controle deslizante, pulso da barra e movimento reduzido;
- `acabamento.css` — desenho, organizado por peça na ordem da página (comum, botões de WhatsApp, faixa do topo, cabeçalho, abertura da home, abertura das landings, seções, rodapé, conteúdo, barra do celular, aviso de medição, preferências do sistema).

Até 23/09/2026 eram onze camadas (`premium`, `ultra-premium`, `mobile-excellence`, `final-polish`…) redefinindo as mesmas peças — o título da home em doze regras de cinco arquivos. A consolidação foi feita medindo estilo computado e geometria de cada elemento em 9 rotas × 9 larguras, antes e depois. Mudanças de propósito, e só elas:

- `backdrop-filter` removido de tudo que tem fundo quase opaco (provas, CTAs, triagem, cartões, barra, aviso); fica só no cabeçalho fixo;
- `overflow-x: clip` saiu do invólucro do site: peça que não cabe aparece no portão de responsividade em vez de ser recortada;
- 360px passa a usar as regras de 360–430 (antes, metade das regras de 320 valia também em 360);
- abaixo de 360px, os botões grandes de WhatsApp da triagem, das seções e do fechamento têm menos respiro, e "Jeferson" deixou de aparecer com reticências;
- o aviso de medição usa a classe `.jb-aviso-medicao` em vez de seletor por `aria-label` com `!important`;
- a landing usa `.jb-landing-hero` em vez de `section[aria-labelledby="abertura-titulo"]:not(.jb-hero-premium)`.

Regra para a próxima mudança: procure a seção da peça em `acabamento.css` antes de criar regra nova; não crie folha nova para ajuste pontual.

### Ritmo das seções (06/11/2026)

O dono achou o site "muito vazio": cada seção trazia o próprio respiro (64, 96 ou 112px por lado) e a home somava mais de 200px de branco entre um assunto e outro no computador. Agora existe **um respiro só**, a classe `.jb-secao` (48px no celular, 64px a partir de 768px, 72px a partir de 1024px). Seção nova usa `.jb-secao`, não `py-*` próprio, e não ganha `padding-block` de exceção no `acabamento.css`.

- A grade de equipamentos logo depois da faixa de nomes abre com respiro curto (`.jb-rolagem + .jb-secao`): a faixa já é a abertura dela.
- Abertura da home e das landings no computador: menos altura acima e abaixo; a 1440px a foto da abertura sobe para perto dos botões.
- Simulador de parada: a partir de ~640px de largura **do próprio cartão** (container query), deita — controles de um lado, resultado do outro, atendentes embaixo. Na home a coluna dele é a larga.
- Celular: as provas da faixa de credenciais e os cartões de "Por que a JB" levam o ícone ao lado do título; as fichas de equipamento da triagem ficam deitadas (foto ao lado do nome); a foto de "Na sua clínica ou na nossa bancada" fica paisagem (5:4); os selos da chamada final são pílulas que quebram linha.

Resultado medido (Chromium, movimento reduzido): home de 10.137 para ~9.150px a 1440 e de 14.618 para ~13.470px a 390.

## Validação final

Comando:

```bash
pnpm validacao:final
```

Pré-requisito: **Docker com o daemon rodando**. O comando não usa o banco configurado na máquina: sobrescreve as variáveis críticas (inclusive zera `JBPREV_DATABASE_URL`) e cria um PostgreSQL 17 descartável em container próprio, publicado só em `127.0.0.1`, por padrão na porta `55432`. A aplicação sobe por padrão na `3456`. As duas portas precisam estar livres: a validação **não** reaproveita servidor alheio (já aconteceu de a suíte rodar contra o site de outro projeto) e confere que quem responde é a JB.

O orquestrador `scripts/validacao-final.mjs` executa, em sequência:

1. verificação arquitetural;
2. lint;
3. TypeScript;
4. testes unitários (2 workers);
5. PostgreSQL 17 efêmero, pronto por TCP e confirmado duas vezes;
6. migrações e cargas base, demo e operação nesse banco;
7. destinos de medição **fictícios** (GA4, Google Ads e Meta) no banco efêmero, para o aviso de consentimento e a medição serem testados de verdade;
8. Chromium do Playwright;
9. build de produção apontado para o banco efêmero (`connection_limit=3`, `connect_timeout=30`);
10. um único `next start`, com a conferência de que nenhuma página foi gerada com as configurações padrão por falha de banco no build;
11. Playwright do produto público atual (`E2E_EXIGE_MEDICAO=1`: teste de medição não pode se declarar pulado);
12. axe/acessibilidade em mobile e desktop;
13. responsividade de `320` a `1920px`.

Servidor e banco são encerrados no `finally`, também em `SIGINT`/`SIGTERM`, e o container é removido mesmo se não chegar a ficar pronto. O resumo final lista cada etapa com tempo. `VALIDACAO_CONTINUAR=1` roda as três baterias de navegador mesmo que uma falhe (para ver tudo numa rodada); a validação continua reprovada.

```bash
VALIDACAO_PORTA=3457 VALIDACAO_DB_PORTA=55433 pnpm validacao:final
```

Cobertura:

- Playwright em `320×760`, `390×844`, `1440×900` e `1920×1080`: jornada da home e das 7 landings; telefone fixo e os dois WhatsApps; primeira dobra do celular com título e os dois atendentes; composição de desktop sem "celular esticado"; triagem completa (equipamento, sintoma, situação e cidade) no WhatsApp e na barra do celular; barra que só aparece longe dos CTAs e respeita a área segura; páginas legais sem barra; metadata, canonical, Open Graph (imagem 200 `image/png`) e JSON-LD das 7 landings; sitemap e robots; `410` com `noindex` para a loja antiga; admin anônimo redirecionado, `noindex` e `no-store`;
- consentimento e medição: nenhum script de terceiro antes do "sim"; `PageView` na chegada e em cada navegação do App Router, sem duplicar e sem query arbitrária; `conversion` com `send_to` e `Contact` com campos controlados no clique; revogação; aviso com prioridade sobre a barra no celular. Google e Meta são interceptados pelo teste: nada sai da máquina;
- acessibilidade (axe WCAG 2.2 A/AA) em 390 e 1440: home, 7 landings, Central Técnica, cases, privacidade, termos, 404, 410 e login do painel, mais `h1` e `main` únicos, ordem de títulos, "pular para o conteúdo" como primeira parada do Tab e foco visível nas 30 primeiras paradas. Artigo e case individuais entram automaticamente quando houver publicação;
- responsividade em `320`, `360`, `390`, `430`, `768`, `1024`, `1280`, `1440` e `1920px`: rolagem lateral real, conteúdo fora da tela mesmo sem barra de rolagem, texto recortado por ancestral com `overflow` escondido, texto com reticências, alvo de 24px em todo controle e 44px nos CTAs de conversão, peças essenciais visíveis, os dois atendentes na primeira dobra do celular e revelação por rolagem que não pode congelar abaixo de 100% (390 e 1440, com movimento ligado).

Configuração externa que o código não resolve está listada em **Medição** (GA4 e Meta).

## SEO, páginas institucionais e biblioteca editorial (13/12/2026)

Desde 13/12/2026 o site público é servido pelo renderizador Titan (`src/components/titan/`). Partes desta página que descrevem componentes React antigos (`CabecalhoSite`, `TituloConserto`, `acabamento.css` da home) valem só para Central Técnica e cases, que ainda usam o layout `_layout.tsx`. Detalhes em `docs/seo/README.md`.

- **Identidade:** nome, WhatsApps, endereço, horário, e-mail, ano de início e credenciais vêm do painel por `src/lib/empresa-publica.ts`, em toda página e no JSON-LD (`@id` `/#jb`). Não escreva telefone ou endereço à mão no Titan.
- **Rotas institucionais:** `/sobre`, `/contato`, `/orcamento` (com a seção de garantia), `/infraestrutura-odontologica` e `/assistencia-autorizada-evoxx` (esta só existe com credencial de fonte oficial). `/empresa` e `/estrutura` levam a `/sobre`.
- **Fichas:** cada uma ganhou o bloco "resumo" (resposta direta, sinais que pedem avaliação, quando interromper o uso), em `conteudo-equipamentos.json`. Segurança continua limitada a interromper o uso e seguir o manual; nada de reparo.
- **H1 da home:** "Assistência técnica odontológica em São Paulo" (no desenho do eyebrow) + "Seu consultório não pode parar.".
- **Biblioteca de perguntas:** 270 minutas em `src/conteudo/perguntas-editoriais.json`, todas fora do ar até passar por `pnpm perguntas:revisar` (revisor real, data real, zero bloqueio). Só o publicado aparece, como H3 com âncora na rota de destino; `/perguntas-frequentes` só existe com FAQ publicada.
- **`llms.txt`** é gerado por `src/app/llms.txt/route.ts`, da mesma fonte do sitemap. **IndexNow** existe desligado (`INDEXNOW_KEY`).
- **Medição:** o funil da triagem do Titan (`jb:analytics`) chega ao GA4 pela ponte `src/lib/analytics/ponte-titan.ts`, com consentimento.
