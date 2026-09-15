import type { Metadata } from "next";
import { Suspense } from "react";
import ElectionSimulator from "@/components/election-simulator/election-simulator";

export const metadata: Metadata = {
  title: "Simulateur électoral provincial 2026 - Québec",
  description:
    "Comparez les programmes de la CAQ, du PLQ, du PQ, de Québec solidaire et du PCQ pour l'élection du 5 octobre 2026, et voyez l'impact estimé sur votre portefeuille, vos impôts et votre quotidien.",
  openGraph: {
    title: "Simulateur électoral provincial 2026 - Québec",
    description:
      "CAQ, PLQ, PQ, QS, PCQ : comparez les programmes et l'impact estimé sur votre pouvoir d'achat, vos impôts, votre logement et vos services.",
    type: "article",
  },
};

export default function SimulateurElectoralPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 md:py-20">
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-32">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-royal-blue border-t-transparent" />
          </div>
        }
      >
        <ElectionSimulator scenarioId="provincial-2026" />
      </Suspense>
    </div>
  );
}
