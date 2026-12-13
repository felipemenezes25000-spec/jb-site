import type { Metadata } from "next";
import { Medicao } from "@/components/analytics/medicao";
import { algumDestino, destinosDeMedicao } from "@/lib/analytics/destinos";
import { configuracoesPublicas } from "@/lib/site-publico";
import { Interacoes } from "./cliente";
import { dadosPagina } from "./render.mjs";
import "@/app/(site)/acabamento.css";

export function metadataPagina(slug: string): Metadata {
  const { title, desc: description, url, image, alt } = dadosPagina(slug);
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
  const { schema, body, isEquipment } = dadosPagina(slug);
  const destinos = destinosDeMedicao(await configuracoesPublicas());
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
