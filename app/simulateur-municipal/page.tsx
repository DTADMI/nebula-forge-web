import type { Metadata } from "next";
import { Suspense } from "react";
import ElectionSimulator from "@/components/election-simulator/election-simulator";

export const metadata: Metadata = {
  title: "Simulateur électoral municipal - Montréal 2021",
  description:
    "Replongez dans les programmes de Projet Montréal, d'Ensemble Montréal et de Mouvement Montréal au scrutin du 7 novembre 2021, et voyez comment chaque vision touchait votre quotidien.",
  openGraph: {
    title: "Simulateur électoral municipal - Montréal 2021",
    description:
      "Projet Montréal, Ensemble Montréal, Mouvement Montréal : comparez les programmes de l'élection municipale de 2021 et leur impact sur votre quotidien.",
    type: "article",
  },
};

export default function SimulateurMunicipalPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 md:py-20">
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-32">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-royal-blue border-t-transparent" />
          </div>
        }
      >
        <ElectionSimulator scenarioId="municipal-2021" />
      </Suspense>
    </div>
  );
}
