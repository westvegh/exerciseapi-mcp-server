import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// The README is the most-copied text about exerciseapi.dev (npm, Glama,
// mcpservers.org, socket.dev). Its guide links must point at live guide
// slugs (registry in westvegh/exercise-api web/src/lib/guides/registry.ts)
// and carry the README's utm_source.
const GUIDE_SLUGS = [
  "give-coding-agent-exercise-library",
  "exercise-api-for-ai-coding-tools",
  "vibe-code-workout-app-exercise-data",
  "exercise-data-for-ai-workout-generator",
  "is-there-a-workout-api",
];

describe("README guide links", () => {
  const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");
  const section = readme.split("## Guides")[1]?.split("\n## ")[0] ?? "";

  it("has a Guides section before Contributing", () => {
    expect(readme.indexOf("## Guides")).toBeGreaterThan(-1);
    expect(readme.indexOf("## Guides")).toBeLessThan(readme.indexOf("## Contributing"));
  });

  it("links each guide once, tagged utm_source=mcp-readme", () => {
    for (const slug of GUIDE_SLUGS) {
      const url = `https://exerciseapi.dev/guides/${slug}?utm_source=mcp-readme`;
      expect(section.split(url).length - 1).toBe(1);
    }
    expect(section).toContain("https://exerciseapi.dev/guides?utm_source=mcp-readme");
  });

  it("every exerciseapi.dev guide link in the section is a known slug", () => {
    const found = [...section.matchAll(/exerciseapi\.dev\/guides\/([a-z0-9-]+)/g)].map((m) => m[1]);
    expect(found.sort()).toEqual([...GUIDE_SLUGS].sort());
  });
});
