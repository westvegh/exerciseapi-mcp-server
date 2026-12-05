import { describe, it, expect } from "vitest";
import { SEARCH_EXERCISES_DESCRIPTION } from "../src/tools/search-exercises.js";
import { GET_EXERCISE_DESCRIPTION } from "../src/tools/get-exercise.js";
import { GET_STATS_DESCRIPTION } from "../src/tools/get-stats.js";

// Directories (Glama, mcpservers.org) list these descriptions publicly; the copy rules ban the em dash habit.
describe("tool description punctuation", () => {
  it.each([
    ["search_exercises", SEARCH_EXERCISES_DESCRIPTION],
    ["get_exercise", GET_EXERCISE_DESCRIPTION],
    ["get_stats", GET_STATS_DESCRIPTION],
  ])("%s has no em dashes", (_name, description) => {
    expect(description).not.toContain("—");
  });
});
