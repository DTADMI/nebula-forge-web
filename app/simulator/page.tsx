import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import SimulatorClient from "@/components/simulator/simulator-client";

export const metadata: Metadata = {
  title: "Simulateur de redistribution économique v4 - Québec/Canada",
  description:
    "Laboratoire de politiques publiques interactif. Spectre économique 0-100, 13 services publics nationalisables, immigration, exploitation des travailleurs, agriculture, écologie, souveraineté numérique, médias, justice réparatrice. 80+ termes de glossaire sourcés.",
  openGraph: {
    title: "Simulateur de redistribution économique v4 - Québec/Canada",
    description:
      "10 modules interactifs pour explorer les politiques économiques : fiscalité, nationalisations, immigration, écologie, souveraineté numérique, justice, et plus. Données réelles 2025-2026.",
    type: "article",
  },
};

export default function SimulatorPage() {
  const modules = [
    { icon: "🌐", label: "Spectre économique", desc: "0-100 · 6 dimensions" },
    { icon: "🏛️", label: "Nationalisations", desc: "13 services publics" },
    { icon: "🌍", label: "Immigration", desc: "6 mythes débunkés" },
    { icon: "🤝", label: "Travail", desc: "Esclavage moderne & précarité" },
    { icon: "🌾", label: "Agriculture", desc: "Souveraineté alimentaire" },
    { icon: "🌿", label: "Écologie", desc: "Transition verte" },
    { icon: "💻", label: "Numérique", desc: "Souveraineté technologique" },
    { icon: "🤝", label: "Interprovincial", desc: "200 G$/an déblocables" },
    { icon: "⚖️", label: "Justice", desc: "Alternatives à la police" },
    { icon: "📰", label: "Médias", desc: "Journalisme & démocratie" },
  ];

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 md:py-20">
      {/* En-tête */}
      <header className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-900/60 to-purple-900/60 border border-blue-500/30 px-3 py-1 text-xs font-medium text-blue-300 mb-4">
          🔬 Laboratoire de politiques publiques · v4
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Simulateur de redistribution économique
        </h1>
        <p className="mt-3 text-base text-gray-400 max-w-2xl mx-auto">
          10 modules interactifs pour explorer les politiques économiques. Inspiré de <em>The Extraction: Capitalism Simulator</em>.
          Données réelles de <strong>Statistique Canada</strong> (Q1 2026), du <strong>DPB</strong> (2025)
          et de <strong>Revenu Québec</strong> (2026).
        </p>
        {/* Module badges */}
        <div className="mt-5 flex flex-wrap justify-center gap-1.5">
          {modules.map((m) => (
            <span key={m.label} className="inline-flex items-center gap-1 rounded-full bg-gray-800/60 border border-gray-700/50 px-2 py-0.5 text-[10px] text-gray-400" title={m.desc}>
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </span>
          ))}
        </div>
      </header>

      {/* Liens vers les simulateurs électoraux */}
      <div className="flex flex-wrap justify-center gap-2 text-xs mb-10 -mt-4">
        <Link href="/simulateur-electoral" className="px-3 py-1.5 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors">
          🗳️ Simulateur électoral provincial (Québec 2026)
        </Link>
        <Link href="/simulateur-municipal" className="px-3 py-1.5 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-gray-200 transition-colors">
          🏙️ Simulateur électoral municipal (Montréal 2021)
        </Link>
      </div>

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