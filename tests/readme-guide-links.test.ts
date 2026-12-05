import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// Each guide link must pair its exact question with its own page and carry the README's tag.
const GUIDES: [question: string, slug: string][] = [
  ["Is there an MCP server for exercise or fitness data?", "fitness-mcp-server-for-exercise-data"],
  ["How do I give Claude Code, Cursor or Codex an exercise library for my app?", "give-coding-agent-exercise-library"],
  ["What makes an exercise API work well with AI coding tools?", "exercise-api-for-ai-coding-tools"],
  ["Where do I get exercise data when I vibe code a workout app?", "vibe-code-workout-app-exercise-data"],
  ["What exercise data should an AI workout generator use?", "exercise-data-for-ai-workout-generator"],
  ["Is there a workout API, or do I build workouts from exercise data?", "is-there-a-workout-api"],
];
const TAG = "?utm_source=mcp-readme";

describe("README guide links", () => {
  const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const start = readme.search(/^## Guides$/m);
  const section = start < 0 ? "" : readme.slice(start).split(/\n## /)[0];
  const links = [...section.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => [m[1], m[2]]);

  it("has a visible Guides section before Contributing", () => {
    expect(start).toBeGreaterThan(-1);
    expect(start).toBeLessThan(readme.search(/^## Contributing$/m));
    expect(readme).not.toContain("<!--");
  });

  it("links exactly the approved questions to their guides, then the hub", () => {
    expect(links).toEqual([
      ...GUIDES.map(([question, slug]) => [question, `https://exerciseapi.dev/guides/${slug}${TAG}`]),
      ["exerciseapi.dev/guides", `https://exerciseapi.dev/guides${TAG}`],
    ]);
  });

  it("puts each guide on its own list line", () => {
    const bullets = section.split("\n").filter((line) => line.startsWith("- "));
    expect(bullets).toHaveLength(GUIDES.length);
    for (const bullet of bullets) expect(bullet).toMatch(/^- \[[^\]]+\]\([^)]+\)$/);
  });
});
