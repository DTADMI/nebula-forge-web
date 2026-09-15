import type { Metadata } from "next";
import { Suspense } from "react";
import ElectionSimulator from "@/components/election-simulator/election-simulator";

export const metadata: Metadata = {
  title: "Simulateur électoral fédéral 2025 - Canada",
  description:
    "Comparez les programmes du PLC, du PCC, du NPD, du Bloc Québécois et du Parti vert à l'élection du 28 avril 2025, et voyez l'impact estimé sur vos impôts, votre logement, vos transports et vos services publics.",
  openGraph: {
    title: "Simulateur électoral fédéral 2025 - Canada",
    description:
      "PLC, PCC, NPD, Bloc Québécois, Parti vert : comparez les programmes et l'impact estimé sur votre portefeuille, vos impôts, vos transports en commun et votre énergie.",
    type: "article",
  },
};

export default function SimulateurFederalPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 md:py-20">
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-32">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-royal-blue border-t-transparent" />
          </div>
        }
      >
        <ElectionSimulator scenarioId="federal-2025" />
      </Suspense>
    </div>
  );
}
