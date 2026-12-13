import { metadataPagina, PaginaTitan } from "@/components/titan/pagina";

/* Existe só quando há FAQ publicada na biblioteca editorial
   (src/conteudo/perguntas-editoriais.json). Sem item publicado, 404. */
const slug = "perguntas-frequentes";
export const metadata = metadataPagina(slug);

export default function Page() {
  return <PaginaTitan slug={slug} />;
}
