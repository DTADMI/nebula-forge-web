import { describe, it, expect } from "vitest";
import { getDefaultUpcomingProjects, UPCOMING_PROJECTS_DEFAULTS } from "@/lib/projects";

describe("projects", () => {
  it("has 12+ projects", () => {
    // Use a lower bound, not an exact count: the portfolio grows over time.
    expect(UPCOMING_PROJECTS_DEFAULTS.length).toBeGreaterThanOrEqual(12);
  });

  it("getDefaultUpcomingProjects adds timestamps", () => {
    const projects = getDefaultUpcomingProjects();
    expect(projects.length).toBe(UPCOMING_PROJECTS_DEFAULTS.length);
    for (const project of projects) {
      expect(project.createdAt).toBeDefined();
      expect(project.updatedAt).toBeDefined();
    }
  });

  it("has QuestHunt as first project", () => {
    expect(UPCOMING_PROJECTS_DEFAULTS[0].id).toBe("questhunt");
    expect(UPCOMING_PROJECTS_DEFAULTS[0].status).toBe("alpha-live");
  });

  it("has Pi Studio as second project", () => {
    expect(UPCOMING_PROJECTS_DEFAULTS[1].id).toBe("pi-studio");
    expect(UPCOMING_PROJECTS_DEFAULTS[1].status).toBe("active-development");
  });

  it("all projects have required fields", () => {
    for (const project of UPCOMING_PROJECTS_DEFAULTS) {
      expect(project.id).toBeTruthy();
      expect(project.name).toBeTruthy();
      expect(project.slug).toBeTruthy();
      expect(project.featureFlagId).toBeTruthy();
      expect(project.technologies.length).toBeGreaterThan(0);
      expect(project.status).toBeTruthy();
    }
  });

  it("scaffolded-local projects are marked correctly", () => {
    const localTools = UPCOMING_PROJECTS_DEFAULTS.filter(
      (p) => p.status === "scaffolded-local"
    );
    expect(localTools.length).toBeGreaterThanOrEqual(1);
    for (const tool of localTools) {
      expect(tool.isActive).toBe(false);
      // Local/personal tools describe themselves as "local" or "personal".
      expect(tool.description.toLowerCase()).toMatch(/local|personal/);
    }
  });

  it("active-development projects have isActive true", () => {
    const active = UPCOMING_PROJECTS_DEFAULTS.filter(
      (p) => p.status === "active-development" || p.status === "alpha-live"
    );
    expect(active.length).toBeGreaterThanOrEqual(3);
    for (const project of active) {
      expect(project.isActive).toBe(true);
    }
  });

  it("project slugs are valid ASCII paths", () => {
    for (const project of UPCOMING_PROJECTS_DEFAULTS) {
      expect(project.slug).toBeTruthy();
      // Slug must be lowercase ASCII with hyphens only
      expect(project.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });
});
