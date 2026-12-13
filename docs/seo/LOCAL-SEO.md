# SEO local — NAP, cobertura e perfis

## Matriz NAP (verificada em 13/12/2026)

| Fonte | Nome | Endereço | Telefone(s) | E-mail | Status |
|---|---|---|---|---|---|
| Site (painel em produção) | JB Soluções Odontológicas | Rua Domingos de Braga, 200, CJ 153, Bloco 3 — Vila dos Remédios — São Paulo/SP | (11) 96341-7994 (Jeferson), (11) 98603-8421 (Jackson) | comercial@jbsolucoesodontologicas.com.br | referência |
| EVOXX — lista oficial SP (`evoxx.com.br/assistencia/?estado=SP&cidade=9668`) | "JB Soluções Odontologicas" e "J.B Soluções Odontológicas." (duas entradas) | Rua Domingos de Braga, 200. AP 153 BL 3, Vila dos Remédios | (11) 9 6341-7994 / 9 8603-8421 | — | consistente; **entrada duplicada** e grafia sem acento |
| Airmed — `airmedbrasil.com.br/assistencia-tecnica/` | J.B. Soluções Odontológicas | Rua Domingos de Braga 200 apto 153 bloco 3 – Vila dos Remédios – SP | **(11) 3715-6362** (fixo desativado em 06/11/2026) e (11) 96341-7994 | comercial@… | **divergente**: telefone desativado |
| Facebook `facebook.com/jbsolucoesodontologicas/` | J.B.Soluções Odontológicas | não lido | não lido | — | existe; conteúdo não verificado |
| Cadastro empresarial (CNPJ) | — | — | — | — | **não encontrado** em fonte pública consultada |
| Google Perfil da Empresa, Bing Places, Apple Business Connect | — | — | — | — | **sem acesso** |

O endereço "Rua Domingos de Matos, 54 — Jardim Iris" citado na auditoria **não apareceu** em nenhuma fonte consultada. Não foi publicado nem removido nada com base nele.

## Pendências para o dono (ações externas, nenhuma feita pelo agente)

1. **Airmed:** pedir a atualização do telefone (tirar o 3715-6362) e confirmar se a JB quer a credencial Airmed publicada no site. Se sim, adicionar em `src/lib/credenciais-de-marca.ts` com a categoria correta (a página do fabricante diz "Assistências Técnicas", sem a palavra "autorizada").
2. **EVOXX:** pedir a unificação das duas entradas e a grafia "JB Soluções Odontológicas".
3. **Endereço:** confirmar se Domingos de Braga, 200 é o endereço operacional e se a JB recebe clientes no local (define se o Perfil da Empresa mostra endereço ou só área de atendimento). Confirmar o endereço fiscal (CNPJ) e se o Jardim Iris existe em algum cadastro.
4. **Cobertura:** lista real de bairros/cidades/CEPs atendidos, condições de deslocamento e modalidades (clínica/bancada). Sem essa lista, `/regioes` não é criada e as 10 perguntas regionais da biblioteca ficam bloqueadas.

## Checklist do Google Perfil da Empresa

- Confirmar propriedade e verificação; tratar duplicatas pelas regras da plataforma.
- Nome real (sem palavra-chave), categoria principal e secundárias pertinentes à assistência técnica.
- Horário (segunda a sexta, 8h–18h30) e feriados; telefone principal igual ao do site; site com UTM (`utm_source=google&utm_medium=organic&utm_campaign=gbp`).
- Área de atendimento real; endereço visível só se houver atendimento presencial.
- Serviços (17 equipamentos + infraestrutura), fotos reais da bancada e da equipe (autorizadas), publicações úteis periódicas.
- Avaliações: pedir a todos os clientes atendidos, de forma neutra e sem incentivo; responder sem dado pessoal nem de paciente.
- Replicar NAP em Bing Places e Apple Business Connect.

## Páginas de região

Não criadas. O critério do prompt (cobertura confirmada, conteúdo próprio por região) não foi atendido: não há lista de localidades nem exemplos autorizados. Quando houver, começar por um hub `/regioes` com a cobertura real; páginas por cidade só com diferença substantiva.
