import { metadataPagina, PaginaTitan } from "@/components/titan/pagina";

const slug = "assistencia-autorizada-evoxx";
export const metadata = metadataPagina(slug);

export default function Page() {
  return <PaginaTitan slug={slug} />;
}
