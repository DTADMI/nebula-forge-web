"use client";

import { useI18n } from "@/lib/i18n";
import type { Trends } from "@/lib/cartographie/trends";

/**
 * Panneau des tendances : les reponses chiffrees aux questions qu'on se pose devant
 * un document trop grand pour etre lu noeud par noued.
 *
 * Chaque ligne est une reponse, pas une statistique decorative : ou sont les gens,
 * quels liens dominent, est-ce que ca circule entre groupes, qui est central, qui
 * reste hors du reseau. Une barre donne la proportion, un mot donne le cas extreme.
 * Sans canvas, donc lisible au clavier et par un lecteur d'ecran.
 */
function Bar({ share, color }: { share: number; color: string }) {
  return (
    <span className="ml-auto flex items-center gap-2">
      <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span
          className="block h-full rounded-full"
          style={{ width: `${Math.round(Math.min(1, Math.max(0, share)) * 100)}%`, backgroundColor: color }}
        />
      </span>
      <span className="w-9 text-right font-mono text-[11px] text-muted-foreground">
        {Math.round(share * 100)}%
      </span>
    </span>
  );
}

export function TrendsPanel({ trends }: { trends: Trends }) {
  const { t } = useI18n();
  const total = Math.max(1, trends.people);
  const relations = Math.max(1, trends.relations);

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3 className="text-sm font-semibold">{t("cartographie.trendsGroups")}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{t("cartographie.trendsGroupsHint")}</p>
        <ul className="mt-2 flex flex-col gap-1.5 text-xs">
          {trends.groups.map((group) => (
            <li key={group.id} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: group.color }}
              />
              <span className="min-w-0 truncate">{group.label}</span>
              <span className="shrink-0 text-muted-foreground">
                {t("cartographie.trendsPeopleCount", {
                  people: group.people,
                  internal: group.internalLinks,
                  external: group.externalLinks,
                })}
              </span>
              <Bar share={group.people / total} color={group.color} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold">{t("cartographie.trendsKinds")}</h3>
        <ul className="mt-2 flex flex-col gap-1.5 text-xs">
          {trends.kinds.length === 0 ? (
            <li className="text-muted-foreground">{t("cartographie.trendsNoKinds")}</li>
          ) : (
            trends.kinds.map((kind) => (
              <li key={kind.id} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1 w-5 shrink-0 rounded-full"
                  style={{ backgroundColor: kind.color }}
                />
                <span className="min-w-0 truncate">{kind.label}</span>
                <span className="shrink-0 text-muted-foreground">{kind.count}</span>
                <Bar share={kind.count / relations} color={kind.color} />
              </li>
            ))
          )}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold">{t("cartographie.trendsStructure")}</h3>
        <dl className="mt-2 flex flex-col gap-1.5 text-xs">
          <div className="flex items-baseline gap-2">
            <dt className="text-muted-foreground">{t("cartographie.trendsCrossing")}</dt>
            <dd className="ml-auto font-mono">{Math.round(trends.crossingShare * 100)}%</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-muted-foreground">{t("cartographie.trendsBusiest")}</dt>
            <dd className="ml-auto min-w-0 truncate">
              {trends.busiest
                ? t("cartographie.trendsBusiestValue", {
                    name: trends.busiest.name,
                    degree: trends.busiest.degree,
                  })
                : t("cartographie.trendsNone")}
            </dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-muted-foreground">{t("cartographie.trendsIsolated")}</dt>
            <dd className="ml-auto font-mono">{trends.isolated}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
