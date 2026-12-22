import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SEARCH_EXERCISES_DESCRIPTION } from "../src/tools/search-exercises.js";
import { GET_EXERCISE_DESCRIPTION } from "../src/tools/get-exercise.js";
import { inputSchema } from "../src/tools/search-exercises.js";
import { LIST_EQUIPMENT_DESCRIPTION } from "../src/tools/list-equipment.js";
import { LIST_MUSCLES_DESCRIPTION } from "../src/tools/list-muscles.js";

// Tool descriptions are read by every MCP client and copied by directories
// (Glama lists them). Facts must match the API and the README plan table.
describe("tool descriptions: facts match the API", () => {
  it("search_exercises states the per-plan result cap, not a flat 100", () => {
    expect(SEARCH_EXERCISES_DESCRIPTION).not.toContain("Returns up to 100 exercises per call.");
    expect(SEARCH_EXERCISES_DESCRIPTION).toContain(
      "Returns up to 20 exercises per call on the Free plan, 50 on Starter, and 100 on Pro, Business and the App license.",
    );
  });

  it("per-plan caps agree with the README plan table", () => {
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    expect(readme).toMatch(/\| Free \| 100 \| 20 \|/);
    expect(readme).toMatch(/\| Starter \| 1,000 \| 50 \|/);
    expect(readme).toMatch(/\| App license \| 1,000 \| 100 \|/);
    expect(readme).toMatch(/\| Pro \| 10,000 \| 100 \|/);
    expect(readme).toMatch(/\| Business \| 100,000 \| 100 \|/);
  });

  // New Free accounts: maxDepth 100 (exercise-api api/src/routes/exercises.ts).
  it("README states the Free depth limit as 100 results per query, not 500", () => {
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    expect(readme).not.toMatch(/first 500/);
    expect(readme).toContain("the first 100 results of each query");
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
    expect(text).toMatch(/exactly/);
  });

  // Pullups, Chin-Up and Bench Dips are stored as "body only", so the value
  // does not promise "no equipment" (prod, 2026-12-02).
  it("search_exercises does not promise that 'body only' needs no equipment", () => {
    const text = inputSchema.shape.equipment.description ?? "";
    expect(text).not.toMatch(/'body only' for no equipment/);
    expect(text).toContain("check each returned exercise before saying it needs no equipment");
  });

  // Some /v1/equipment names (bench, ab wheel) match no exercise.
  it("search_exercises says a listed equipment name can return no exercises", () => {
    const text = inputSchema.shape.equipment.description ?? "";
    expect(text).toContain("A listed name can return no exercises");
  });

  // ?muscle= matches primary_muscles only (migration 031:
  // e.primary_muscles ?| filter_muscle).
  it("search_exercises muscle filter says primary muscles only", () => {
    const text = inputSchema.shape.muscle.description ?? "";
    expect(text).not.toMatch(/primary or secondary/i);
    expect(text).toContain("Matches primary muscles only");
  });

  // Search vector: name, keywords, primary muscles, equipment.
  it("search_exercises query names the four searched fields", () => {
    const text = inputSchema.shape.query.description ?? "";
    expect(text).toContain("names, keywords, primary muscles and equipment");
  });

  // One stored main item per exercise: dumbbell chest presses also need a
  // bench, so every value needs a check, and an empty result must not drop
  // the user's equipment limit.
  it("search_exercises tells agents to check for additional equipment", () => {
    const text = inputSchema.shape.equipment.description ?? "";
    expect(text).toContain("Check each exercise for additional equipment");
    expect(text).not.toContain("omit the filter");
  });

  it("list_equipment does not promise that a listed name has exercises", () => {
    expect(LIST_EQUIPMENT_DESCRIPTION).not.toMatch(/what's available/i);
    expect(LIST_EQUIPMENT_DESCRIPTION).toContain("Use search_exercises to find out");
  });

  // "pectoralis major" alone is not stored (0 records on 2026-12-02).
  it("list_muscles example uses stored muscle names", () => {
    expect(LIST_MUSCLES_DESCRIPTION).toContain("pectoralis major sternal head");
    expect(LIST_MUSCLES_DESCRIPTION).not.toMatch(/pectoralis major['"]/);
  });

  it("README example does not call bench exercises dumbbell-only", () => {
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    expect(readme).not.toContain("with just dumbbells, ");
  });
});

// Barbell_Bench_Press is not in the catalog: the live API answers NOT_FOUND
// (exercise-api loop W23, 2026-12-02). Dumbbell_Bench_Press is a real ID.
// The example sits inline in the get_exercise input schema, so read the source.
describe("get_exercise id example is a real catalog ID", () => {
  it("uses Dumbbell_Bench_Press, not the missing Barbell_Bench_Press", () => {
    const src = readFileSync(new URL("../src/tools/get-exercise.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/'Barbell_Bench_Press'/);
    expect(src).toContain("(e.g., 'Dumbbell_Bench_Press')");
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    expect(readme).not.toMatch(/\bBarbell_Bench_Press\b/);
  });
});
