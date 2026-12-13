"use client";

import { useEffect } from "react";
import { iniciar } from "./interacoes";

export function Interacoes({ slug }: { slug: string }) {
  useEffect(() => {
    const pagina = document.querySelector<HTMLElement>(".jb-titan");
    if (pagina) return iniciar(pagina);
  }, [slug]);
  return null;
}
