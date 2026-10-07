"use client";

import Link from "next/link";
import { ArrowRight, Rocket, Lightbulb, BookOpen, Lock, Hammer, Cpu, Terminal } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";
import { useFeatureFlags } from "@/lib/use-feature-flags";
import { getDefaultProjects } from "@/lib/data";

const STATUS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  planning: Lightbulb,
  "alpha-live": Rocket,
  "active-development": Terminal,
  "pending-completion": Hammer,
  "early-stage": Lightbulb,
  "deployment-blocked": Lock,
  "scaffolded-local": Cpu,
  reference: BookOpen,
};

const STATUS_COLORS: Record<string, string> = {
  "alpha-live": "bg-green-900/40 text-green-300 border-green-500/40",
  "active-development": "bg-blue-900/40 text-blue-300 border-blue-500/40",
  "pending-completion": "bg-yellow-900/40 text-yellow-300 border-yellow-500/40",
  "early-stage": "bg-purple-900/40 text-purple-300 border-purple-500/40",
  "deployment-blocked": "bg-red-900/40 text-red-300 border-red-500/40",
  "scaffolded-local": "bg-gray-800/40 text-gray-400 border-gray-600/40",
  reference: "bg-gray-800/40 text-gray-400 border-gray-600/40",
};

function getStatusKey(status: string): string {
  const map: Record<string, string> = {
    "alpha-live": "alphaLive",
    "active-development": "activeDevelopment",
    "pending-completion": "pendingCompletion",
    "early-stage": "earlyStage",
    "deployment-blocked": "deploymentBlocked",
    "scaffolded-local": "scaffoldedLocal",
  };
  return map[status] || status;
}

export default function UpcomingPage() {
  const { check } = useFeatureFlags();
  const { t } = useTranslation();

  // Cette page liste les projets *a venir*. Un produit deja en ligne
  // (status "alpha-live", comme QuestHunt) n'a rien a y faire : il est
  // presente sur l'accueil avec un lien direct vers l'application live.
  const projects = getDefaultProjects()
    .filter((project) => project.status !== "alpha-live")
    .filter((project) => check(project.featureFlagId));

  return (
    <div className="container mx-auto max-w-6xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{t("nav.upcoming")}</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("home.portfolio.subtitle")}
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-16">
          <Rocket className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold">{t("home.portfolio.title")}</h2>
          <p className="mt-2 text-muted-foreground">
            {t("errors.notFoundMessage")}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const StatusIcon = STATUS_ICONS[project.status] || Lightbulb;
            const statusColor = STATUS_COLORS[project.status] || "bg-gray-800/40 text-gray-400 border-gray-600/40";
            const statusLabel = t(`common.status.${getStatusKey(project.status)}` as never) as string || project.status;
            return (
              <div
                key={project.id}
                className="group rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/30"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <StatusIcon className="h-5 w-5 text-primary" />
                  </div>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusColor}`}>
                    {statusLabel}
                  </span>
                </div>
                <h3 className="font-semibold">{project.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{project.description}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  {project.links && project.links.length > 0 &&
                    project.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        {link.label} <ArrowRight className="h-3 w-3" />
                      </a>
                    ))}
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary hover:underline"
                  >
                    {t("nav.details")} <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
