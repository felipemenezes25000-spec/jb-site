import { metadataPagina, PaginaTitan } from "@/components/titan/pagina";

const slug = "";
export const metadata = metadataPagina(slug);

export default function Page() {
  return <PaginaTitan slug={slug} />;
}
