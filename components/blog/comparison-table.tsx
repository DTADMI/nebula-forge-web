"use client";

import { Children, isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { ResponsiveTable } from "@/components/ui/responsive-table";

// ComparisonTable - compaction mobile pour les tableaux de comparaison du blog.
//
// Pourquoi : un tableau large (ex. « Poste | CAQ | PLQ | PQ | QS | PCQ ») rendu
// en cartes empilees produit une longue colonne de panneaux sur mobile, ce qui
// noie le lecteur. Ici, sur un contenant etroit, les colonnes de comparaison
// deviennent des ONGLETS : on choisit un parti et on lit ses positions poste par
// poste. Sur un contenant large, le tableau normal est conserve.
//
// Un tableau a moins de 4 colonnes n'est pas une comparaison : il garde le rendu
// responsive habituel (cartes labellisees).

type CellProps = { children?: ReactNode; colSpan?: number };
type AnyElement = ReactElement<CellProps>;

function isElement(node: ReactNode): node is AnyElement {
  return isValidElement(node);
}

function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isElement(node)) return textOf(node.props.children);
  return "";
}

function rowsOf(children: ReactNode, type: string): AnyElement[] {
  return Children.toArray(children).filter(
    (child): child is AnyElement => isElement(child) && child.type === type,
  );
}

interface ComparisonTableProps {
  label: string;
  children?: ReactNode;
}

export function ComparisonTable({ label, children }: ComparisonTableProps) {
  const [activeColumn, setActiveColumn] = useState(1);
  const [activeRow, setActiveRow] = useState(0);

  const topLevel = Children.toArray(children).filter(isElement);
  const head = topLevel.find((child) => child.type === "thead");
  const body = topLevel.find((child) => child.type === "tbody");
  const headRow = head ? rowsOf(head.props.children, "tr")[0] : undefined;
  const headerCells = headRow ? Children.toArray(headRow.props.children).filter(isElement) : [];
  const bodyRows = body ? rowsOf(body.props.children, "tr") : [];

  const headers = headerCells.map((cell) => textOf(cell.props.children));
  const hasColSpan = headerCells.some((cell) => Boolean(cell.props.colSpan));
  const dataColumns = headers.slice(1);

  // Pas une comparaison large (ou structure inattendue) : rendu responsive usuel.
  if (hasColSpan || dataColumns.length < 1 || bodyRows.length === 0) {
    return <ResponsiveTable label={label}>{children}</ResponsiveTable>;
  }

  // Tableau a DEUX colonnes (libelle -> valeur) : ce n'est pas une comparaison
  // large, et le rendu en cartes empilees produit une longue colonne de
  // panneaux. On le presente en ONGLETS par ligne : un onglet par libelle, le
  // panneau affiche la valeur. Tableau complet conserve sur contenant large.
  if (dataColumns.length === 1) {
    return (
      <>
        <div className="hidden sm:block">
          <ResponsiveTable label={label}>{children}</ResponsiveTable>
        </div>

        <div className="sm:hidden" data-comparison-tabs data-comparison-tabs-rows>
          <div
            role="tablist"
            aria-label={label}
            className="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1"
          >
            {bodyRows.map((row, index) => {
              const cells = Children.toArray(row.props.children).filter(isElement);
              const rowLabel = cells[0] ? textOf(cells[0].props.children) : "";
              const selected = activeRow === index;
              return (
                <button
                  key={`${rowLabel}-${index}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveRow(index)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {rowLabel}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="mt-3 rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground"
          >
            {(() => {
              const row = bodyRows[activeRow];
              const cells = row ? Children.toArray(row.props.children).filter(isElement) : [];
              return cells[1] ? cells[1].props.children : null;
            })()}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="hidden sm:block">
        <ResponsiveTable label={label}>{children}</ResponsiveTable>
      </div>

      <div className="sm:hidden" data-comparison-tabs>
        <div
          role="tablist"
          aria-label={label}
          className="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1"
        >
          {dataColumns.map((header, index) => {
            const column = index + 1;
            const selected = activeColumn === column;
            return (
              <button
                key={`${header}-${column}`}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveColumn(column)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {header}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" className="mt-3 divide-y divide-border rounded-xl border border-border bg-card">
          {bodyRows.map((row, rowIndex) => {
            const cells = Children.toArray(row.props.children).filter(isElement);
            const rowLabel = cells[0] ? textOf(cells[0].props.children) : "";
            const value = cells[activeColumn] ? cells[activeColumn].props.children : null;
            return (
              <div key={rowIndex} className="px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {rowLabel}
                </p>
                <div className="mt-1 text-sm text-foreground">{value}</div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
