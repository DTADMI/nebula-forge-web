import type { Metadata } from "next";

import { getServerTranslations } from "@/lib/i18n/server";
import { SUIVI_UPDATED } from "@/lib/suivi";

export const metadata: Metadata = {
  title: "Suivi des textes en cours",
  description:
    "Les dossiers législatifs et réglementaires qui changent des droits, avec leur état daté et la source officielle où le vérifier.",
};

/**
 * Page de suivi des textes en cours.
 *
 * POURQUOI CETTE PAGE EXISTE (2026-11-13)
 * Trois notes de blogue décrivent des textes qui changent des droits : le bilan
 * fédéral (C-39), le « DOGE québécois » (lois 9, 11, 94, seuils d'immigration), et la
 * mécanique du vote. Une note se lit une fois ; un texte se suit. Cette page est
 * l'endroit où revenir entre deux scrutins : chaque ligne porte un état DATÉ et une
 * source officielle, pour que le lecteur puisse vérifier plutôt que croire.
 *
 * Elle est statique et volontairement mise à jour à la main : une donnée vivante
 * (appel d'API, base de données) exigerait une infrastructure que ce site statique
 * n'a pas, et une fausse fraîcheur serait pire que pas de page du tout.
 */

const FILE_COUNT = 6;



const SOURCE_URLS: Record<number, string> = {
  1: "https://www.assnat.qc.ca/fr/travaux-parlementaires/projets-loi/projet-loi-11-43-2.html",
  2: "https://www.assnat.qc.ca/fr/travaux-parlementaires/projets-loi/projet-loi-9-43-2.html",
  3: "https://www.assnat.qc.ca/fr/travaux-parlementaires/projets-loi/projet-loi-94-43-1.html",
  4: "https://www.quebec.ca/nouvelles/actualites/details/planification-pluriannuelle-et-plan-dimmigration-2026-quebec-baisse-ses-seuils-dimmigration-66857",
  5: "https://www.parl.ca/legisinfo/fr/projet-de-loi/45-1/c-39",
  6: "https://www.canada.ca/fr/ministere-finances/nouvelles/2026/11/le-gouvernement-du-canada-publie-le-budget-de-2026--maitres-chez-nous.html",
};

export default async function SuiviPage() {
  const { t } = await getServerTranslations();

  const files = Array.from({ length: FILE_COUNT }, (_, index) => index + 1);

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 sm:py-16">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("suivi.title")}</h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">{t("suivi.subtitle")}</p>
      </header>

      <section className="mt-10" aria-labelledby="suivi-files">
        <h2 id="suivi-files" className="sr-only">
          {t("suivi.headFile")}
        </h2>
        <ul className="flex flex-col gap-4">
          {files.map((index) => (
            <li key={index} className="rounded-xl border border-border bg-card p-4 sm:p-6">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-lg font-semibold leading-snug">
                  {t(`suivi.file${index}Title`)}
                </h3>
                <span className="inline-flex w-fit shrink-0 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                  {t(`suivi.file${index}Status`)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(`suivi.file${index}Effect`)}
              </p>
              <a
                className="mt-3 inline-block break-all text-sm font-medium text-primary underline underline-offset-4"
                href={SOURCE_URLS[index]}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t("suivi.headSource")} : {t(`suivi.file${index}Source`)}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-3xl" aria-labelledby="suivi-method">
        <h2 id="suivi-method" className="text-2xl font-semibold tracking-tight">
          {t("suivi.methodTitle")}
        </h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          <li>{t("suivi.method1")}</li>
          <li>{t("suivi.method2")}</li>
          <li>{t("suivi.method3")}</li>
        </ol>
        <p className="mt-6 text-xs text-muted-foreground">
          {t("suivi.updatedLabel")} : {SUIVI_UPDATED}
        </p>
      </section>
    </div>
  );
}
