import type { Metadata } from "next";
import { Suspense } from "react";
import ElectionSimulator from "@/components/election-simulator/election-simulator";

export const metadata: Metadata = {
  title: "Simulateur électoral municipal - Montréal 2025",
  description:
    "Comparez les programmes d'Ensemble Montréal, de Projet Montréal, de Transition Montréal, d'Action Montréal et de Futur Montréal à l'élection du 2 novembre 2025, et voyez l'impact estimé sur votre logement, vos taxes et vos services.",
  openGraph: {
    title: "Simulateur électoral municipal - Montréal 2025",
    description:
      "Ensemble Montréal, Projet Montréal, Transition Montréal, Action Montréal, Futur Montréal : comparez les programmes du scrutin municipal du 2 novembre 2025.",
    type: "article",
  },
};

export default function SimulateurMunicipal2025Page() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 md:py-20">
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-32">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-royal-blue border-t-transparent" />
          </div>
        }
      >
        <ElectionSimulator scenarioId="municipal-2025" />
      </Suspense>
    </div>
  );
}
