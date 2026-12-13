import { metadataPagina, PaginaTitan } from "@/components/titan/pagina";

const slug = "fotopolimerizador";
export const metadata = metadataPagina(slug);

export default function Page() {
  return <PaginaTitan slug={slug} />;
}
