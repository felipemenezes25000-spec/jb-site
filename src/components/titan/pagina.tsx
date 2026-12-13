import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Medicao } from "@/components/analytics/medicao";
import { algumDestino, destinosDeMedicao } from "@/lib/analytics/destinos";
import { empresaDasConfiguracoes } from "@/lib/empresa-publica";
import { casesTemPublicacao, centralTemPublicacao, configuracoesPublicas } from "@/lib/site-publico";
import { Interacoes } from "./cliente";
import { dadosPaginaOuNulo, paginaDoSite } from "./render.mjs";
import "@/app/(site)/acabamento.css";

export function metadataPagina(slug: string): Metadata {
  const dados = dadosPaginaOuNulo(slug);
  /* Rota que só existe com conteúdo publicado (ex.: /perguntas-frequentes):
     sem conteúdo, a página responde 404 e não pede indexação. */
  if (!dados) return { title: { absolute: "Página não encontrada | JB" }, robots: { index: false, follow: true } };
  const { title, desc: description, url, image, alt } = dados;
  const images = [{ url: image, alt }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    icons: { icon: "/assets/jb-simbolo.png", apple: "/assets/jb-simbolo.png" },
    openGraph: {
      type: "website", locale: "pt_BR", siteName: "JB Soluções Odontológicas",
      title, description, url, images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function PaginaTitan({ slug }: { slug: string }) {
  const configuracoes = await configuracoesPublicas();
  /* A identidade (WhatsApps, nomes, endereço, horário, ano de início) vem do
     painel, como no resto do site. Central Técnica e cases entram no rodapé
     só quando têm publicação: link para página vazia seria promessa falsa. */
  const [central, cases] = await Promise.all([centralTemPublicacao(), casesTemPublicacao()]);
  const pagina = paginaDoSite(slug, empresaDasConfiguracoes(configuracoes), { central, cases });
  if (!pagina) notFound();
  const { schema, body, isEquipment } = pagina;
  const destinos = destinosDeMedicao(configuracoes);
  const controle = algumDestino(destinos)
    ? '<button type="button" id="revise-cookies">Cookies e medição</button>'
    : "";
  // O HTML vem dos modelos e do catálogo locais. Campos da triagem ficam no navegador.
  const html = body.replace("<!--medicao-->", controle);
  return (
    <div data-motion-ignore data-jb-site="assistencia">
      <link rel="stylesheet" href="/jb-titan.css" precedence="titan" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }} />
      <div
        className={slug ? "jb-titan subpage" : "jb-titan home"}
        data-slug={isEquipment ? slug : ""}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <Interacoes slug={slug} />
      <Medicao destinos={destinos} />
    </div>
  );
}
