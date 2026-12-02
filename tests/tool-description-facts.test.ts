import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SEARCH_EXERCISES_DESCRIPTION } from "../src/tools/search-exercises.js";
import { GET_EXERCISE_DESCRIPTION } from "../src/tools/get-exercise.js";
import { inputSchema } from "../src/tools/search-exercises.js";

// Tool descriptions are read by every MCP client and copied by directories
// (Glama lists them). Facts must match the API and the README plan table.
describe("tool descriptions: facts match the API", () => {
  it("search_exercises states the per-plan result cap, not a flat 100", () => {
    expect(SEARCH_EXERCISES_DESCRIPTION).not.toContain("Returns up to 100 exercises per call.");
    expect(SEARCH_EXERCISES_DESCRIPTION).toContain(
      "Returns up to 20 exercises per call on the Free plan, 50 on Starter, and 100 on Pro and Business.",
    );
  });

  it("per-plan caps agree with the README plan table", () => {
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    expect(readme).toMatch(/\| Free \| 100 \| 20 \|/);
    expect(readme).toMatch(/\| Starter \| 1,000 \| 50 \|/);
    expect(readme).toMatch(/\| Pro \| 10,000 \| 100 \|/);
    expect(readme).toMatch(/\| Business \| 100,000 \| 100 \|/);
  });

  it("search_exercises uses the README exercise count, not the old 2,198+", () => {
    expect(SEARCH_EXERCISES_DESCRIPTION).not.toContain("2,198");
    expect(SEARCH_EXERCISES_DESCRIPTION).toContain("2,200 exercises across 12 categories");
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    expect(readme).toContain("2,200 exercises across 12 categories");
  });

  it("no tool description or README makes the unsourced 'vetted' claim", () => {
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    for (const text of [SEARCH_EXERCISES_DESCRIPTION, GET_EXERCISE_DESCRIPTION, readme]) {
      expect(text).not.toMatch(/vetted/i);
    }
  });

  it("get_exercise does not imply every exercise has a video", () => {
    expect(GET_EXERCISE_DESCRIPTION).toContain("demonstration video (when available)");
    expect(SEARCH_EXERCISES_DESCRIPTION).toContain("(when available) demonstration videos");
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    expect(readme).toContain("variations, video (when available). |");
  });

  // The API matches equipment exactly (e.equipment = any(filter_equipment),
  // migration 031) and stores "body only"; "bodyweight" returns nothing.
  it("search_exercises equipment example uses a stored value, not 'bodyweight'", () => {
    const text = inputSchema.shape.equipment.description ?? "";
    expect(text).not.toContain("'bodyweight'");
    expect(text).toContain("'body only'");
    expect(text).toContain("An unknown value returns no exercises");
  });

  // ?muscle= matches primary_muscles only (migration 031:
  // e.primary_muscles ?| filter_muscle).
  it("search_exercises muscle filter says primary muscles only", () => {
    const text = inputSchema.shape.muscle.description ?? "";
    expect(text).not.toMatch(/primary or secondary/i);
    expect(text).toContain("Matches primary muscles only");
  });
});
