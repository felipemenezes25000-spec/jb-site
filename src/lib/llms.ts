import { enderecoEmLinha, nomesDosAtendentes, type EmpresaPublica } from "@/lib/empresa-publica";

/* ============================================================================
   llms.txt

   Um resumo em Markdown do que a JB é e de quais páginas públicas existem,
   para ferramentas que leem esse formato. É recurso complementar: o Google
   declara que não usa `llms.txt`, e nenhum buscador ou assistente promete
   rastrear, citar ou recomendar quem o publica. Ele não substitui sitemap,
   conteúdo útil nem dados estruturados.

   Regras, todas testadas:
   - só URL canônica e pública (as mesmas do sitemap) e só conteúdo publicado;
   - nada de rota administrativa, token, rascunho ou dado de cliente;
   - nada de instrução dirigida a modelo de linguagem;
   - campo vazio no painel some do texto, sem marcador de pendência.

   Antes era um arquivo estático em `public/`, que repetia à mão os títulos das
   páginas e os telefones — e envelhecia sozinho a cada mudança no painel.
   ============================================================================ */

export type PaginaListada = { url: string; title: string; kind: string };
export type PublicacaoListada = { url: string; title: string };

export type DadosDoLlms = {
  empresa: EmpresaPublica;
  paginas: readonly PaginaListada[];
  artigos?: readonly PublicacaoListada[];
  cases?: readonly PublicacaoListada[];
  /** URL do hub da Central Técnica, só quando há artigo publicado. */
  central?: string;
  /** URL da lista de cases, só quando há case publicado. */
  listaDeCases?: string;
};

/** O título da página sem o sufixo de marca: "Conserto de autoclave… | JB" → "Conserto de autoclave…". */
function tituloLimpo(titulo: string) {
  return titulo.split(" | ")[0].trim();
}

function linha(texto: string) {
  return texto.replace(/[\r\n]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

function link(titulo: string, url: string) {
  return `- [${linha(titulo).replace(/[[\]]/g, "")}](${url})`;
}

export function montarLlmsTxt(dados: DadosDoLlms) {
  const { empresa: e, paginas } = dados;
  const doTipo = (tipo: string) => paginas.filter((pagina) => pagina.kind === tipo);
  const evoxx = e.credenciais.find((credencial) => credencial.marca === "EVOXX");

  const resumo = [
    "Assistência técnica de equipamentos odontológicos de todas as marcas",
    "e infraestrutura de água e esgoto para consultórios",
    e.area ? `em ${e.area}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const blocos: string[] = [`# ${linha(e.nome)}`, `> ${linha(resumo)}.`];

  const atendimento = [
    e.desde ? `- Em atividade desde ${e.desde}.` : "",
    e.horario ? `- Horário: ${linha(e.horario)}.` : "",
    e.atendentes.length
      ? `- WhatsApp: ${e.atendentes.map((a) => `${linha(a.nome)} ${linha(a.exibicao)}`).join("; ")}. O atendimento é direto com ${nomesDosAtendentes(e)}.`
      : "",
    e.email ? `- E-mail: ${e.email}` : "",
    e.endereco ? `- Endereço: ${linha(enderecoEmLinha(e.endereco))}.` : "",
    "- Orçamento antes da troca de peças. Infraestrutura hidráulica só é orçada depois de visita técnica ao local.",
    evoxx ? `- ${evoxx.rotulo} ${evoxx.marca}, conferível na lista oficial do fabricante: ${evoxx.fonte}` : "",
  ].filter(Boolean);
  blocos.push(`## Atendimento\n\n${atendimento.join("\n")}`);

  const home = doTipo("home");
  const institucionais = doTipo("institucional");
  if (home.length || institucionais.length) {
    blocos.push(
      `## Empresa e contato\n\n${[...home, ...institucionais].map((p) => link(tituloLimpo(p.title), p.url)).join("\n")}`,
    );
  }

  const equipamentos = doTipo("equipamento");
  if (equipamentos.length) {
    blocos.push(`## Serviços por equipamento\n\n${equipamentos.map((p) => link(tituloLimpo(p.title), p.url)).join("\n")}`);
  }

  const conhecimento = [
    ...(dados.central && dados.artigos?.length ? [link("Central Técnica", dados.central)] : []),
    ...(dados.artigos ?? []).map((a) => link(a.title, a.url)),
    ...(dados.listaDeCases && dados.cases?.length ? [link("Cases técnicos", dados.listaDeCases)] : []),
    ...(dados.cases ?? []).map((c) => link(c.title, c.url)),
  ];
  if (conhecimento.length) blocos.push(`## Conhecimento técnico\n\n${conhecimento.join("\n")}`);

  const legais = doTipo("legal");
  if (legais.length) blocos.push(`## Políticas\n\n${legais.map((p) => link(tituloLimpo(p.title), p.url)).join("\n")}`);

  return `${blocos.join("\n\n")}\n`;
}
