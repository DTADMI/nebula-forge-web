import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ComparisonTable } from "@/components/blog/comparison-table";

/**
 * NF-UX-007/008 - compaction des tableaux du blog.
 *
 * Regle verifiee : sur un contenant etroit, un tableau s'affiche en ONGLETS, pas
 * en une serie de panneaux empiles. Trois cas :
 *  - >= 3 colonnes : onglets par COLONNE (comparaison de partis) ;
 *  - 2 colonnes : onglets par LIGNE (liste libelle -> valeur) ;
 *  - 1 colonne ou en-tete a colSpan : repli sur le tableau de cartes labelisees.
 *
 * react-markdown passe la `thead` et la `tbody` comme enfants du composant
 * `table`; le test reproduit exactement cette forme (deux enfants distincts).
 */

function render(nodes: ReactNode) {
  return renderToStaticMarkup(
    <ComparisonTable label="Tableau de donnees">{nodes}</ComparisonTable>,
  );
}

function table(header: ReactNode, rows: ReactNode[]): ReactNode {
  return [
    <thead key="head">
      <tr>{header}</tr>
    </thead>,
    <tbody key="body">
      {rows.map((row, index) => (
        <tr key={index}>{row}</tr>
      ))}
    </tbody>,
  ];
}

describe("ComparisonTable (compaction mobile)", () => {
  it("rend des onglets par colonne pour un tableau large", () => {
    const html = render(
      table(
        [<th key="1">Poste</th>, <th key="2">PQ</th>, <th key="3">QS</th>],
        [
          [<td key="1">Logement</td>, <td key="2">Aide a l&apos;achat</td>, <td key="3">Logement social</td>],
          [<td key="1">Climat</td>, <td key="2">Efficacite</td>, <td key="3">Transition</td>],
        ],
      ),
    );
    expect(html).toContain("data-comparison-tabs");
    expect(html).toContain('role="tablist"');
    expect(html).not.toContain("data-comparison-tabs-rows");
    expect(html).toContain(">PQ<");
    expect(html).toContain(">QS<");
  });

  it("rend des onglets par ligne pour un tableau a deux colonnes", () => {
    const html = render(
      table(
        [<th key="1">Secteur</th>, <th key="2">Engagement</th>],
        [
          [<td key="1">Logement</td>, <td key="2">Remise TVQ</td>],
          [<td key="1">Itinerance</td>, <td key="2">1 G$ sur 4 ans</td>],
        ],
      ),
    );
    expect(html).toContain("data-comparison-tabs-rows");
    expect(html).toContain('role="tablist"');
    expect(html).toContain(">Logement<");
    expect(html).toContain(">Itinerance<");
  });

  it("replie sur les cartes labelisees quand ce n'est pas une comparaison", () => {
    const html = render(
      table([<th key="1">Mesure</th>], [[<td key="1">Baisse de la taxe sur l&apos;essence</td>]]),
    );
    expect(html).toContain("blog-table-wrap");
    expect(html).not.toContain("data-comparison-tabs");
  });
});
