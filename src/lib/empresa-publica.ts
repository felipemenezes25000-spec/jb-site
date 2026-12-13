import { autorizacoesVerificaveis, ROTULO_DA_CATEGORIA, type Credencial } from "@/lib/credenciais-de-marca";
import { contatosWhatsapp } from "@/lib/contatos-whatsapp";
import { somenteDigitos } from "@/lib/format";
import type { SettingsMap } from "@/lib/settings";

/* ============================================================================
   A JB como ela aparece em público: uma fonte só

   Nome, contatos, endereço, horário, área e credenciais saem daqui para todas
   as superfícies públicas: home e páginas de equipamento (renderizador Titan),
   JSON-LD, `llms.txt`, Central Técnica e cases. Antes, o Titan tinha a empresa
   escrita à mão no próprio código, e o que a equipe editava no painel não
   chegava à home nem às 17 páginas de equipamento.

   A origem dos valores é o painel (`configuracoesPublicas`), que já volta aos
   dados reais da JB (`SETTING_DEFAULTS`) quando o banco não responde. Este
   módulo só traduz: é puro, sem banco e sem `server-only`, para o teste de
   consistência rodar sem subir nada.

   Regra de ouro: campo vazio ou ilegível é omitido. Nada de "TODO", telefone
   de exemplo, endereço genérico ou horário presumido no HTML público.
   ============================================================================ */

/** Sufixo do identificador estável da empresa no grafo de dados estruturados. */
export const SUFIXO_ID_EMPRESA = "/#jb";

/** O `@id` da JB em qualquer página: `https://www.jbsolucoesodontologicas.com.br/#jb`. */
export function idDaEmpresa(origem: string) {
  return `${origem.replace(/\/+$/, "")}${SUFIXO_ID_EMPRESA}`;
}

export type AtendentePublico = {
  nome: string;
  /** Só dígitos, com DDI: `5511963417994`. É o caminho do `wa.me`. */
  numero: string;
  /** Como a pessoa lê: `(11) 96341-7994`. */
  exibicao: string;
};

export type EnderecoPublico = {
  logradouro: string;
  bairro?: string;
  cidade: string;
  uf?: string;
  cep?: string;
};

export type HorarioEstruturado = {
  dias: readonly string[];
  abre: string;
  fecha: string;
};

export type CredencialPublica = {
  marca: string;
  rotulo: string;
  fonte: string;
};

export type EmpresaPublica = {
  nome: string;
  resumo?: string;
  email?: string;
  /** Ano de início, só quando é um ano de quatro dígitos. */
  desde?: string;
  atendentes: AtendentePublico[];
  /** Texto livre do painel, como aparece no site: "Segunda a sexta, das 8h às 18h30". */
  horario?: string;
  /** O mesmo horário lido com segurança, ou ausente quando o texto não é claro. */
  horarioEstruturado?: HorarioEstruturado;
  endereco?: EnderecoPublico;
  /** "São Paulo e região" — da área declarada no painel ou, na falta dela, da cidade do endereço. */
  area?: string;
  /** Perfis oficiais com URL http(s). */
  redes: string[];
  credenciais: CredencialPublica[];
};

function limpo(valor: string | null | undefined) {
  const texto = (valor ?? "").trim();
  return texto || undefined;
}

/** "(11) 96341-7994" → "5511963417994". Vazio quando não há número utilizável. */
export function numeroInternacional(valor: string | null | undefined) {
  const digitos = somenteDigitos(valor ?? "");
  if (digitos.length < 10) return "";
  return digitos.startsWith("55") && digitos.length >= 12 ? digitos : `55${digitos}`;
}

const DIAS_DA_SEMANA = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/**
 * "Segunda a sexta, das 8h às 18h30" → segunda a sexta, 08:00–18:30.
 *
 * O campo é texto livre no painel. Quando a leitura não é inequívoca, a função
 * devolve `undefined` e o horário sai dos dados estruturados — nunca vira um
 * horário presumido.
 */
export function lerHorario(texto: string | null | undefined): HorarioEstruturado | undefined {
  const valor = (texto ?? "").toLowerCase();
  const ate = /segunda(?:-feira)?\s*(?:a|à|-)\s*(sexta|s[áa]bado)/.exec(valor);
  if (!ate) return undefined;
  const dias = DIAS_DA_SEMANA.slice(0, ate[1] === "sexta" ? 5 : 6);

  const faixa = /(\d{1,2})\s*h\s*(\d{2})?\s*(?:às|as|a|-)\s*(\d{1,2})\s*h\s*(\d{2})?/.exec(valor);
  if (!faixa) return undefined;
  const hora = (h: string, m?: string) => `${h.padStart(2, "0")}:${(m ?? "00").padStart(2, "0")}`;
  const abre = hora(faixa[1], faixa[2]);
  const fecha = hora(faixa[3], faixa[4]);
  if (Number(faixa[1]) > 23 || Number(faixa[3]) > 23 || abre >= fecha) return undefined;
  return { dias, abre, fecha };
}

function credenciaisPublicas(lista?: readonly Credencial[]): CredencialPublica[] {
  return autorizacoesVerificaveis(lista).map((credencial) => ({
    marca: credencial.marca,
    rotulo: ROTULO_DA_CATEGORIA[credencial.categoria],
    fonte: credencial.fonte,
  }));
}

/**
 * As configurações do painel traduzidas para o que o site publica.
 *
 * `credenciais` é parâmetro só para o teste; o site usa a lista oficial de
 * `credenciais-de-marca.ts`, que exige fonte https do fabricante.
 */
export function empresaDasConfiguracoes(
  s: SettingsMap,
  credenciais?: readonly Credencial[],
): EmpresaPublica {
  const atendentes = contatosWhatsapp(s)
    .map(({ numero, nome }) => ({
      nome: nome || "Atendimento",
      numero: numeroInternacional(numero),
      exibicao: numero.trim(),
    }))
    .filter((atendente) => atendente.numero);

  const cidade = limpo(s.endereco_cidade);
  const logradouro = limpo(s.endereco_logradouro);
  const endereco: EnderecoPublico | undefined =
    logradouro && cidade
      ? {
          logradouro,
          bairro: limpo(s.endereco_bairro),
          cidade,
          uf: limpo(s.endereco_uf),
          cep: limpo(s.endereco_cep),
        }
      : undefined;

  const desde = limpo(s.empresa_desde);
  const redes = [s.facebook, s.instagram, s.linkedin, s.youtube]
    .map((url) => (url ?? "").trim())
    .filter((url) => /^https?:\/\/\S+$/i.test(url));

  const email = limpo(s.email);

  return {
    nome: limpo(s.empresa_nome) ?? "JB Soluções Odontológicas",
    resumo: limpo(s.empresa_resumo),
    email: email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : undefined,
    desde: desde && /^\d{4}$/.test(desde) ? desde : undefined,
    atendentes,
    horario: limpo(s.horario),
    horarioEstruturado: lerHorario(s.horario),
    endereco,
    area: limpo(s.area_atendimento) ?? (cidade ? `${cidade} e região` : undefined),
    redes,
    credenciais: credenciaisPublicas(credenciais),
  };
}

/** "Jeferson ou Jackson"; "Jeferson"; ou "a equipe da JB" quando não há nome. */
export function nomesDosAtendentes(empresa: Pick<EmpresaPublica, "atendentes">) {
  const nomes = empresa.atendentes.map((atendente) => atendente.nome);
  if (nomes.length === 0) return "a equipe da JB";
  if (nomes.length === 1) return nomes[0];
  return `${nomes.slice(0, -1).join(", ")} ou ${nomes[nomes.length - 1]}`;
}

/** "Rua Domingos de Braga, 200, CJ 153, Bloco 3, Vila dos Remédios, São Paulo, SP". */
export function enderecoEmLinha(endereco: EnderecoPublico) {
  return [endereco.logradouro, endereco.bairro, endereco.cidade, endereco.uf].filter(Boolean).join(", ");
}

/** O telefone que representa a empresa no JSON-LD: o WhatsApp principal. */
export function telefoneDaEmpresa(empresa: Pick<EmpresaPublica, "atendentes">) {
  const principal = empresa.atendentes[0];
  return principal ? `+${principal.numero}` : undefined;
}

/**
 * A entidade da JB para o `@graph` de qualquer página.
 *
 * `LocalBusiness` e não `Dentist`: a JB não é clínica, é assistência técnica.
 * Nada de nota, avaliação, preço, faixa de preço ou coordenada que não esteja
 * confirmada. O endereço publicado é o operacional do painel.
 */
export function entidadeDaEmpresa(
  empresa: EmpresaPublica,
  origem: string,
  extras: { servicos?: readonly { nome: string; url: string; id: string }[]; assuntos?: readonly string[] } = {},
) {
  const base = origem.replace(/\/+$/, "");
  const horario = empresa.horarioEstruturado;
  const entidade: Record<string, unknown> = {
    "@type": "LocalBusiness",
    "@id": idDaEmpresa(base),
    name: empresa.nome,
    url: `${base}/`,
    logo: `${base}/assets/jb-logo.png`,
    image: `${base}/assets/bancada.webp`,
    description: empresa.resumo,
    email: empresa.email,
    telephone: telefoneDaEmpresa(empresa),
    foundingDate: empresa.desde,
    address: empresa.endereco
      ? {
          "@type": "PostalAddress",
          streetAddress: [empresa.endereco.logradouro, empresa.endereco.bairro].filter(Boolean).join(", "),
          addressLocality: empresa.endereco.cidade,
          addressRegion: empresa.endereco.uf,
          postalCode: empresa.endereco.cep,
          addressCountry: "BR",
        }
      : undefined,
    openingHoursSpecification: horario
      ? {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [...horario.dias],
          opens: horario.abre,
          closes: horario.fecha,
        }
      : undefined,
    areaServed: empresa.area,
    contactPoint: empresa.atendentes.length
      ? empresa.atendentes.map((atendente) => ({
          "@type": "ContactPoint",
          name: atendente.nome,
          telephone: `+${atendente.numero}`,
          contactType: "customer service",
          availableLanguage: "pt-BR",
          areaServed: empresa.area,
        }))
      : undefined,
    sameAs: empresa.redes.length ? empresa.redes : undefined,
    knowsAbout: extras.assuntos?.length ? [...extras.assuntos] : undefined,
    hasOfferCatalog: extras.servicos?.length
      ? {
          "@type": "OfferCatalog",
          name: "Assistência técnica odontológica",
          itemListElement: extras.servicos.map((servico) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", "@id": servico.id, name: servico.nome, url: servico.url },
          })),
        }
      : undefined,
  };
  return Object.fromEntries(Object.entries(entidade).filter(([, valor]) => valor !== undefined && valor !== ""));
}
