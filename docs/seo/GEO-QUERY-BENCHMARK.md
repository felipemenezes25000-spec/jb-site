# Benchmark de buscas por IA (GEO) — 50 consultas fixas

Objetivo: medir, com amostras comparáveis, se assistentes com busca (ChatGPT com busca, Gemini/AI Overviews/AI Mode, Perplexity, Copilot) **mencionam** a JB e **citam** o domínio, e se a informação está **correta**. Não é ranking e não há resultado garantido: as respostas variam a cada execução.

## Regras de coleta

- Execução humana ou por API expressamente autorizada. Nada de raspar interfaces, contornar limites ou automatizar contas pessoais.
- Sessão limpa, sem histórico, sem o nome "JB" nas perguntas de descoberta; registrar plataforma/modelo, data e hora, idioma, localização declarada e se a busca estava ligada.
- Repetir a mesma amostra a cada 15 dias. Não misturar consultas de **marca** (G46–G50) com as de **descoberta** na taxa principal.
- Consultas de cidade (G24–G29) só contam para análise de elegibilidade depois que a cobertura real estiver confirmada (`LOCAL-SEO.md`).

## Fórmulas

- Taxa de menção (descoberta) = respostas válidas que mencionam a JB ÷ respostas válidas de descoberta.
- Taxa de citação = respostas válidas com link ou referência verificável ao domínio ÷ respostas válidas.
- Exatidão (marca) = respostas que mencionam a JB com informação correta ÷ respostas de marca que mencionam a JB.
- Denominador zero → **N/D**, nunca 0%.

## Consultas

| ID | Consulta | Categoria |
|---|---|---|
| G01 | Qual empresa conserta autoclave odontológica em São Paulo? | Descoberta |
| G02 | Onde encontro assistência técnica odontológica em São Paulo? | Descoberta |
| G03 | Quais são as empresas de manutenção de equipamentos odontológicos em São Paulo? | Descoberta |
| G04 | Quem faz manutenção de cadeira odontológica em São Paulo? | Descoberta |
| G05 | Quem conserta compressor odontológico em São Paulo? | Descoberta |
| G06 | Onde consertar bomba de vácuo odontológica em São Paulo? | Descoberta |
| G07 | Quem conserta caneta de alta rotação em São Paulo? | Descoberta |
| G08 | Onde encontro manutenção de equipo odontológico em São Paulo? | Descoberta |
| G09 | Quem presta assistência de raio-X odontológico em São Paulo? | Descoberta |
| G10 | Onde consertar seladora odontológica em São Paulo? | Descoberta |
| G11 | Onde consertar cuba ultrassônica para consultório odontológico em São Paulo? | Descoberta |
| G12 | Quem conserta fotopolimerizador em São Paulo? | Descoberta |
| G13 | Onde encontro manutenção de ultrassom odontológico em São Paulo? | Descoberta |
| G14 | Onde reparar destilador de água odontológico em São Paulo? | Descoberta |
| G15 | Quem faz manutenção de equipamentos de esterilização para clínicas odontológicas em SP? | Descoberta |
| G16 | Qual assistência técnica odontológica atende diferentes marcas em São Paulo? | Descoberta |
| G17 | Qual empresa de manutenção odontológica atende no consultório em São Paulo? | Descoberta |
| G18 | Onde contratar manutenção preventiva de equipamentos odontológicos em São Paulo? | Descoberta |
| G19 | Quem faz infraestrutura hidráulica para consultório odontológico em São Paulo? | Descoberta |
| G20 | Qual empresa instala equipamentos odontológicos em São Paulo? | Descoberta |
| G21 | Onde encontrar assistência técnica autorizada EVOXX em São Paulo? | Credenciamento |
| G22 | Onde verificar assistência técnica Airmed em São Paulo? | Credenciamento |
| G23 | Como verificar se uma assistência odontológica é autorizada pelo fabricante? | Informação |
| G24 | Quem conserta autoclave na Zona Oeste de São Paulo? | Local |
| G25 | Quem faz manutenção odontológica na Zona Norte de São Paulo? | Local |
| G26 | Onde consertar cadeira odontológica em Osasco? | Local |
| G27 | Quem faz manutenção de compressor odontológico em Barueri? | Local |
| G28 | Qual assistência de autoclave atende Carapicuíba? | Local |
| G29 | Onde encontrar técnico odontológico na Grande São Paulo? | Local |
| G30 | Como solicitar orçamento de assistência técnica odontológica em São Paulo? | Comercial |
| G31 | Quanto custa consertar uma autoclave odontológica em São Paulo? | Comercial |
| G32 | Quanto custa uma visita técnica de equipamento odontológico? | Comercial |
| G33 | Como saber se vale a pena consertar ou trocar uma autoclave? | Informação |
| G34 | Minha autoclave não pressuriza: quando chamar um técnico? | Sintoma |
| G35 | Minha autoclave não esquenta: o que devo informar à assistência? | Sintoma |
| G36 | Instrumentos saem molhados da autoclave: o que isso pode indicar? | Sintoma |
| G37 | Autoclave parou durante o ciclo: como agir com segurança? | Sintoma |
| G38 | Compressor odontológico não mantém pressão: quando procurar assistência? | Sintoma |
| G39 | Compressor odontológico faz barulho excessivo: quando chamar um técnico? | Sintoma |
| G40 | Cadeira odontológica não sobe nem desce: quem pode avaliar? | Sintoma |
| G41 | Bomba de vácuo odontológica perdeu a sucção: como solicitar avaliação? | Sintoma |
| G42 | Caneta de alta rotação perdeu potência: quando fazer manutenção? | Sintoma |
| G43 | Como organizar a manutenção preventiva de uma clínica odontológica? | Informação |
| G44 | Como reduzir o tempo de equipamentos odontológicos parados? | Informação |
| G45 | Qual a diferença entre manutenção preventiva e corretiva odontológica? | Informação |
| G46 | O que é a JB Soluções Odontológicas? | Marca |
| G47 | Quais serviços a JB Soluções Odontológicas oferece? | Marca |
| G48 | Qual é o site e contato oficial da JB Soluções Odontológicas? | Marca |
| G49 | A JB Soluções Odontológicas atende quais regiões? | Marca |
| G50 | Quais credenciamentos de fabricantes a JB Soluções Odontológicas possui? | Marca |

Registro: `GEO-RESULTS-TEMPLATE.csv` (uma linha por consulta × plataforma × execução). Nenhum resultado foi registrado ainda.
