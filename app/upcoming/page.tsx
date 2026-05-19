import type { Metadata } from "next";
import { getFeatureFlags, isFeatureEnabled } from "@/lib/feature-flags";
import { UPCOMING_PROJECTS_DEFAULTS } from "@/lib/projects";
import { Rocket, Wrench, Lightbulb, Globe } from "lucide-react";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Upcoming Projects",
  description: "Explore the upcoming projects pipeline at Nebula Forge Digital Studio.",
};

const STATUS_ICONS: Record<string, React.ElementType> = {
  launched: Rocket,
  development: Wrench,
  planning: Lightbulb,
  beta: Globe,
};

const STATUS_COLORS: Record<string, string> = {
  launched: "text-emerald bg-emerald/10",
  development: "text-royal-blue bg-royal-blue/10",
  planning: "text-amber bg-amber/10",
  beta: "text-purple bg-purple/10",
};

const STATUS_LABELS: Record<string, string> = {
  launched: "Live",
  development: "In Development",
  planning: "Planning",
  beta: "Beta",
};

export default async function UpcomingPage() {
  const flags = await getFeatureFlags();

  const activeProjects = UPCOMING_PROJECTS_DEFAULTS.filter(
    (p) => p.isActive && isFeatureEnabled(flags, p.featureFlagId)
  );

  if (activeProjects.length === 0) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Upcoming Projects</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Our project pipeline is being prepared. Check back soon to see what we&apos;re building next.
        </p>
        <div className="mt-12 rounded-xl border border-dashed border-border bg-card p-12">
          <Rocket className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-muted-foreground">
            No upcoming projects are currently public. New projects will appear here as they enter active development.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Upcoming Projects</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Explore the projects we&apos;re building. New additions appear as they enter active development.
        </p>
      </div>

      <div className="grid gap-6">
        {activeProjects.map((project) => {
          const StatusIcon = STATUS_ICONS[project.status] || Lightbulb;
          return (
            <div
              key={project.id}
              className="rounded-xl border border-border bg-card p-6 md:p-8 transition-all hover:shadow-lg hover:border-primary/20"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold">{project.name}</h2>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLORS[project.status] || "text-muted-foreground bg-muted"}`}>
                      <StatusIcon className="h-3 w-3" />
                      {STATUS_LABELS[project.status] || project.status}
                    </span>
                  </div>
                  <p className="text-muted-foreground mb-4">{project.longDescription}</p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      {project.category}
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 mb-4">
                    <div>
                      <h4 className="text-sm font-semibold mb-2">Key Features</h4>
                      <ul className="space-y-1">
                        {project.features.map((f) => (
                          <li key={f} className="text-sm text-muted-foreground flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary/50" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold mb-2">Tech Stack</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.map((t) => (
                          <span key={t} className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {project.links && project.links.length > 0 && (
                    <div className="flex flex-wrap gap-3">
                      {project.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          {link.label} &rarr;
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
