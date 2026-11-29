import type { Metadata } from "next";

import { SimulatorPanel } from "@/components/souche/simulator-panel";

export const metadata: Metadata = {
  title: "Souche : un mecanisme a la fois",
  description:
    "Demonstration d'un simulateur d'evolution : selection et derive, nourriture et capacite de charge, contagion. Les graphiques se lisent comme une experience, pas comme une animation.",
};

/**
 * Page de demonstration du moteur de Souche.
 *
 * POURQUOI UNE PAGE DE DEMONSTRATION, ET PAS LE PRODUIT
 * Le produit vit dans son depot : quatre modules, un editeur de configuration, un export,
 * vingt-quatre tests navigateur. Ici, on montre la DEMARCHE du studio (un mecanisme isole,
 * une consequence observee, une limite declaree) sans entretenir une seconde interface qui
 * divergerait a la premiere evolution. La copie du moteur est verifiee par une garde de
 * derive (`scripts/check-souche-drift.mjs`), pas par la memoire de qui l'a copiee.
 */
export default function SouchePage() {
  return (
    <div data-app-surface className="mx-auto flex h-[calc(100dvh-5rem)] max-w-6xl flex-col overflow-hidden px-4 pb-3 pt-20 sm:px-6">
      <SimulatorPanel />
    </div>
  );
}
