import type { Metadata } from "next";
import { Scale, GitBranch, Mail, Recycle } from "lucide-react";
import { getServerTranslations } from "@/lib/i18n/server";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Code source",
  description:
    "Le code de ce site et du moteur Souche est distribué sous GNU AGPL-3.0-or-later. Voici comment en obtenir la source.",
};

/**
 * Page d'offre de source (AGPL-3.0, section 13).
 *
 * Pourquoi une page et pas seulement un fichier LICENSE : la licence AGPL exige
 * que la source soit OFFERTE aux personnes qui utilisent le logiciel par un
 * reseau. Un fichier LICENSE dans le depot ne remplit pas cette obligation, parce
 * que la personne qui ouvre le site ne le voit pas. Cette page est donc la
 * contrepartie visible de la licence, et elle doit rester vraie : si le depot
 * demenage ou devient prive, c'est ici qu'il faut changer l'adresse.
 */
/**
 * Deux miroirs publics du meme depot, verifies accessibles sans authentification
 * le 2026-11-30. Les adresses sont ecrites ici, en un seul endroit, pour qu'une
 * migration de miroir se corrige une fois et se voie dans le test.
 */
const MIRRORS = {
  github: "https://github.com/DTADMI",
  gitlab: "https://gitlab.com/tadmidarryl",
} as const;

function RepoLinks({ name }: { name: keyof typeof REPOS }) {
  const { github, gitlab } = REPOS[name];
  return (
    <span className="inline-flex gap-2">
      <a href={github} className="underline underline-offset-2 hover:text-foreground" rel="noopener">
        GitHub
      </a>
      <a href={gitlab} className="underline underline-offset-2 hover:text-foreground" rel="noopener">
        GitLab
      </a>
    </span>
  );
}

const REPOS = {
  "nebula-forge-web": {
    github: `${MIRRORS.github}/nebula-forge-web`,
    gitlab: `${MIRRORS.gitlab}/nebula-forge-web`,
  },
  souche: {
    github: `${MIRRORS.github}/souche`,
    gitlab: `${MIRRORS.gitlab}/souche`,
  },
} as const;

export default async function CodeSourcePage() {
  const { t } = await getServerTranslations();
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Demande de source AGPL")}`;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight">{t("code.title")}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{t("code.subtitle")}</p>

      <section className="mt-10 rounded-xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Scale className="h-5 w-5 text-royal-blue" aria-hidden="true" />
          {t("code.licenceTitle")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("code.licence")}</p>
        <p className="mt-3 text-sm text-muted-foreground">{t("code.licenceWhy")}</p>
      </section>

      <section className="mt-6 rounded-xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <GitBranch className="h-5 w-5 text-royal-blue" aria-hidden="true" />
          {t("code.reposTitle")}
        </h2>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
          <li>
            {t("code.repoWeb")}{" "}
            <RepoLinks name="nebula-forge-web" />
          </li>
          <li>
            {t("code.repoSouche")}{" "}
            <RepoLinks name="souche" />
          </li>
        </ul>
      </section>

      <section className="mt-6 rounded-xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Mail className="h-5 w-5 text-royal-blue" aria-hidden="true" />
          {t("code.obtainTitle")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("code.obtain")}</p>
        <a
          href={mailto}
          title={t("code.obtainCta")}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          {t("code.obtainCta")}
        </a>
      </section>

      <section className="mt-6 rounded-xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Recycle className="h-5 w-5 text-royal-blue" aria-hidden="true" />
          {t("code.reuseTitle")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("code.reuse")}</p>
      </section>
    </div>
  );
}
