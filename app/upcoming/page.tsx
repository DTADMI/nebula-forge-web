"use client";

import Link from "next/link";
import { ArrowRight, Rocket, Wrench, Lightbulb, Globe as GlobeIcon } from "lucide-react";
import { useTranslation } from "@/lib/i18n/provider";
import { useFeatureFlags } from "@/lib/use-feature-flags";
import { UPCOMING_PROJECTS_DEFAULTS } from "@/lib/projects";

const STATUS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  planning: Lightbulb,
  development: Wrench,
  beta: GlobeIcon,
  launched: Rocket,
};

export default function UpcomingPage() {
  const { check } = useFeatureFlags();
  const { t } = useTranslation();

  const projects = UPCOMING_PROJECTS_DEFAULTS.filter(
    (p) => p.isActive && check(p.featureFlagId)
  );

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
            return (
              <div
                key={project.id}
                className="group rounded-xl border border-border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/30"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <StatusIcon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground capitalize">
                    {project.status === "launched"
                      ? t("common.status.launched")
                      : project.status === "development"
                        ? t("common.status.inDevelopment")
                        : project.status === "beta"
                          ? t("common.status.beta")
                          : t("common.status.planning")}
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

                {project.links && project.links.length > 0 && (
                  <div className="mt-4">
                    {project.links.map((link) => (
                      <Link
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        {link.label} <ArrowRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
