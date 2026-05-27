import { describe, it, expect } from "vitest";
import { getDefaultUpcomingProjects, UPCOMING_PROJECTS_DEFAULTS } from "@/lib/projects";

describe("projects", () => {
  it("has default projects", () => {
    expect(UPCOMING_PROJECTS_DEFAULTS.length).toBeGreaterThan(0);
  });

  it("getDefaultUpcomingProjects adds timestamps", () => {
    const projects = getDefaultUpcomingProjects();
    expect(projects.length).toBe(UPCOMING_PROJECTS_DEFAULTS.length);
    for (const project of projects) {
      expect(project.createdAt).toBeDefined();
      expect(project.updatedAt).toBeDefined();
    }
  });

  it("has StoryForge as first project", () => {
    expect(UPCOMING_PROJECTS_DEFAULTS[0].id).toBe("storyforge");
    expect(UPCOMING_PROJECTS_DEFAULTS[0].status).toBe("development");
  });

  it("all projects have required fields", () => {
    for (const project of UPCOMING_PROJECTS_DEFAULTS) {
      expect(project.id).toBeTruthy();
      expect(project.name).toBeTruthy();
      expect(project.slug).toBeTruthy();
      expect(project.featureFlagId).toBeTruthy();
      expect(project.technologies.length).toBeGreaterThan(0);
    }
  });
});
