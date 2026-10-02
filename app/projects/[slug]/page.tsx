import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Sparkles, Layers } from "lucide-react";
import { getProject, getProjectSlugs } from "@/lib/data";
import { getServerTranslations } from "@/lib/i18n/server";

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

type Props = {
  params: Promise<{ slug: string }>;
};

// Metadata propre par projet : sans cela, les pages /projects/<slug> heritaient
// du titre de l accueil, donc chaque projet se presentait de facon identique
// dans les resultats de recherche.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) {
    return { title: "Project not found", robots: { index: false, follow: false } };
  }
  return {
    title: project.name,
    description: project.description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      type: "website",
      title: project.name,
      description: project.description,
      url: `/projects/${slug}`,
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  const { t } = await getServerTranslations();

  if (!project) {
    notFound();
  }

  const statusLabel = t(`common.status.${project.status}` as never) as string || project.status;

  const STATUS_COLORS: Record<string, string> = {
    "alpha-live": "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
    "active-development": "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
    "pending-completion": "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    "early-stage": "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
    "deployment-blocked": "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    "scaffolded-local": "bg-gray-100 text-gray-600 dark:bg-gray-800/40 dark:text-gray-400",
    reference: "bg-gray-100 text-gray-600 dark:bg-gray-800/40 dark:text-gray-400",
  };
  const statusColor = STATUS_COLORS[project.status] || "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <Link
        href="/upcoming"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("projectDetail.backToPortfolio")}
      </Link>

      <header className="mb-10">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor}`}
          >
            {statusLabel}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
            {project.category}
          </span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">{project.name}</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          {project.longDescription}
        </p>
      </header>

      {project.links && project.links.length > 0 && (
        <div className="mb-10 flex flex-wrap gap-3">
          {project.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="h-4 w-4" />
              {link.label}
            </a>
          ))}
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-2">
        <section className="bg-card rounded-xl border p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold mb-4">
            <Sparkles className="h-5 w-5 text-amber-500" />
            {t("projectDetail.features")}
          </h2>
          <ul className="space-y-2">
            {project.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                {feature}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-card rounded-xl border p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold mb-4">
            <Layers className="h-5 w-5 text-blue-500" />
            {t("projectDetail.technologies")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}