import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// AI answers quote this README; the copy rules ban the em dash habit.
describe("README punctuation", () => {
  it("has no em dashes", () => {
    const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
    expect(readme).not.toContain("—");
  });
});
