"use client";

import { useMemo } from "react";

import { useI18n } from "@/lib/i18n";
import { buildGroupMatrix, intensity } from "@/lib/cartographie/matrix";
import type { ResolvedDocument } from "@/lib/cartographie/schema";

/**
 * Matrice groupes x groupes : « qui relie qui », la question qu'une toile ne montre
 * pas. L'unite d'affichage est la case, donc la lecture est exacte, bornee par le
 * nombre de groupes declares, et accessible sans canvas (une vraie table HTML).
 *
 * Au-dela d'une dizaine de groupes, la table reste lisible mais le nom des colonnes
 * s'abrege : la matrice dit alors la structure, et le tableau complet porte le
 * detail.
 */
export function MatrixView({ document }: { document: ResolvedDocument }) {
  const { t } = useI18n();
  const matrix = useMemo(() => buildGroupMatrix(document), [document]);

  if (matrix.groups.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("cartographie.matrixEmpty")}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        {t("cartographie.matrixHint", {
          groups: matrix.groups.length,
          ungrouped: matrix.ungrouped,
        })}
      </p>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-max border-collapse text-sm">
          <caption className="sr-only">{t("cartographie.matrixCaption")}</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-card px-2 py-2 text-left text-xs font-semibold">
                {t("cartographie.matrixCorner")}
              </th>
              {matrix.groups.map((group) => (
                <th key={group.id} scope="col" className="px-2 py-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: group.color }}
                    />
                    <span className="max-w-[9rem] truncate">{group.label}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.groups.map((row, rowIndex) => (
              <tr key={row.id} className="border-t border-border">
                <th scope="row" className="sticky left-0 z-10 bg-card px-2 py-1.5 text-left text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="max-w-[9rem] truncate">{row.label}</span>
                    <span className="text-muted-foreground">({row.people})</span>
                  </span>
                </th>
                {matrix.groups.map((column, columnIndex) => {
                  const value = matrix.cells[rowIndex]![columnIndex]!;
                  const share = intensity(value, matrix.max);
                  return (
                    <td
                      key={column.id}
                      className="px-2 py-1.5 text-center font-mono text-xs"
                      style={{
                        backgroundColor: value === 0 ? undefined : `${row.color}${Math.round(share * 55).toString(16).padStart(2, "0")}`,
                      }}
                      title={t("cartographie.matrixCell", {
                        from: row.label,
                        to: column.label,
                        count: value,
                      })}
                    >
                      {value === 0 ? "·" : value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
