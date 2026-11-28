import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

/**
 * ResponsiveTable - NF-UX-008.
 *
 * Un seul tableau semantique. Sur un contenant large, il s'affiche comme un
 * tableau normal ; sur un contenant etroit (mobile ou panneau redimensionne),
 * le CSS empile chaque ligne en carte et chaque cellule affiche son en-tete.
 * Aucun defilement horizontal n'est impose.
 *
 * Le composant reconstruit le `thead`/`tbody` fourni par react-markdown pour
 * poser les roles ARIA (la semantique de tableau est perdue des que le CSS
 * remplace `display`) et un `data-label` par cellule. Tout est rendu cote
 * serveur : aucun JavaScript n'est necessaire.
 */

type ElementProps = Record<string, unknown> & { children?: ReactNode };
type AnyElement = ReactElement<ElementProps>;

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

function elementsOfType(children: ReactNode, type: string): AnyElement[] {
  return Children.toArray(children).filter(
    (child): child is AnyElement => isElement(child) && child.type === type,
  );
}

function headerCells(row: AnyElement): string[] {
  return Children.toArray(row.props.children)
    .filter(isElement)
    .map((cell) => textOf(cell.props.children).trim());
}

/** Clone les lignes d'en-tete pour poser `role` et `scope`. */
function renderHead(thead: AnyElement | undefined): ReactNode {
  if (!thead) return null;
  const rows = Children.toArray(thead.props.children)
    .filter(
      (child): child is AnyElement => isElement(child) && child.type === "tr",
    )
    .map((row, rowIndex) => {
      const cells = Children.toArray(row.props.children)
        .filter(isElement)
        .map((cell) =>
          cloneElement(cell, {
            scope: "col",
            role: "columnheader",
          } as ElementProps),
        );
      return cloneElement(row, { role: "row", key: rowIndex } as ElementProps, cells);
    });
  return cloneElement(thead, {}, rows);
}

/** Clone les lignes du corps pour poser `role` et `data-label` par cellule. */
function renderBody(tbody: AnyElement | undefined, headers: string[]): ReactNode {
  if (!tbody) return null;
  const rows = Children.toArray(tbody.props.children)
    .filter(
      (child): child is AnyElement => isElement(child) && child.type === "tr",
    )
    .map((row, rowIndex) => {
      const cells = Children.toArray(row.props.children)
        .filter(isElement)
        .map((cell, cellIndex) => {
          const value = textOf(cell.props.children).trim();
          // A one-token label ("Parti", "PLC", "NPD") must never break inside
          // the word: the cell gets `white-space: nowrap`, and the table widens
          // instead. Measured 2026-11-28: "Parti" rendered as "Par ti" and
          // "PLC" as "PL C" because the prose forced `overflow-wrap: anywhere`.
          const isShortToken = /^\S{1,12}$/u.test(value);
          const className = [cell.props.className, isShortToken ? "blog-table-nowrap" : ""]
            .filter(Boolean)
            .join(" ");
          return cloneElement(cell, {
            role: "cell",
            "data-label": headers[cellIndex] ?? "",
            ...(className ? { className } : {}),
          } as ElementProps);
        });
      return cloneElement(row, { role: "row", key: rowIndex } as ElementProps, cells);
    });
  return cloneElement(tbody, {}, rows);
}

export interface ResponsiveTableProps {
  children?: ReactNode;
  label: string;
}

export function ResponsiveTable({ children, label, ...props }: ResponsiveTableProps) {
  const thead = elementsOfType(children, "thead")[0];
  const tbody = elementsOfType(children, "tbody")[0];

  let headers: string[] = [];
  if (thead) {
    const headerRows = elementsOfType(thead.props.children, "tr");
    const lastHeaderRow = headerRows[headerRows.length - 1];
    if (lastHeaderRow) headers = headerCells(lastHeaderRow);
  }

  return (
    <div className="blog-table-wrap" role="region" aria-label={label} tabIndex={0}>
      <table role="table" aria-label={label} {...props}>
        <caption className="sr-only">{label}</caption>
        {renderHead(thead)}
        {renderBody(tbody, headers)}
      </table>
    </div>
  );
}
