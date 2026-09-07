import type { Metadata } from "next";
import { Suspense } from "react";
import SimulatorClient from "@/components/simulator/simulator-client";

export const metadata: Metadata = {
  title: "Simulateur de redistribution économique — Québec/Canada",
  description:
    "Simulateur interactif explorant la redistribution des richesses au Québec et au Canada. Ajustez les taux d'imposition, l'impôt sur la fortune, le dividende citoyen (UBI) et visualisez l'impact sur les inégalités, la pauvreté et les finances publiques.",
  openGraph: {
    title: "Simulateur de redistribution économique — Québec/Canada",
    description:
      "Simulez différents scénarios de redistribution des richesses. Modèle basé sur les données réelles de Statistique Canada, du DPB et de Revenu Québec (2025-2026).",
    type: "article",
  },
};

export default function SimulatorPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 md:py-20">
      {/* En-tête */}
      <header className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-900/40 border border-blue-500/30 px-3 py-1 text-xs font-medium text-blue-300 mb-4">
          Outil interactif
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Simulateur de redistribution économique
        </h1>
        <p className="mt-3 text-base text-gray-400 max-w-2xl mx-auto">
          Explorez différents scénarios de redistribution des richesses au Québec et au Canada.
          Inspiré de <em>The Extraction: Capitalism Simulator</em>, ce modèle utilise les données
          réelles de <strong>Statistique Canada</strong> (Q1 2026), du <strong>DPB</strong> (2025)
          et de <strong>Revenu Québec</strong> (2026).
        </p>
      </header>

      {/* Simulateur (client component) */}
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-32">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-400 border-t-transparent" />
          </div>
        }
      >
        <SimulatorClient />
      </Suspense>
    </div>
  );
}