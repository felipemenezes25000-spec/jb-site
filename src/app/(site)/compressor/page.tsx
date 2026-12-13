import { metadataPagina, PaginaTitan } from "@/components/titan/pagina";

const slug = "compressor";
export const metadata = metadataPagina(slug);

export default function Page() {
  return <PaginaTitan slug={slug} />;
}
