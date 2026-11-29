import type { Metadata } from "next";

import { CartographieClient } from "@/components/cartographie/cartographie-client";

export const metadata: Metadata = {
  title: "Cartographie relationnelle",
  description:
    "Decrivez des personnes et leurs liens, puis affichez le resultat en tableau, en arbre, en graphe ou en galaxie 3D. Import JSON, YAML ou CSV, export PNG, JPEG, PDF et fichier de donnees.",
};

/**
 * Page de cartographie relationnelle.
 *
 * POURQUOI CETTE PAGE EXISTE (2026-11-26)
 * Le visualiseur de Velvet Galaxy repond a une question differente : « qui est
 * lie a qui DANS le reseau social ». Ici, la question est « quelles sont les
 * relations que JE declare », avec mes mots, mes couleurs et mes styles, a partir
 * d'un fichier ou d'un formulaire, sans compte et sans base de donnees. Le jour
 * ou les deux surfaces voudront la meme mecanique, un paquet partage se decidera
 * (ADR) ; copier 2 300 lignes liees a huit tables Supabase aurait donne un fork
 * mort a la premiere evolution.
 */
export default function CartographiePage() {
  return (
    <div data-app-surface className="mx-auto flex h-[calc(100dvh-5rem)] max-w-7xl flex-col overflow-hidden px-4 pb-3 pt-20 sm:px-6">
      <CartographieClient />
    </div>
  );
}
