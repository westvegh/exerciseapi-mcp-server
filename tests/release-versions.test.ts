import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// A release publishes package.json to npm, then server.json to the MCP
// Registry. If the versions differ, the registry points at an old npm package.
const read = (file: string) =>
  JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"));

describe("release versions", () => {
  it("server.json and its npm package carry the package.json version", () => {
    const { name, version } = read("package.json");
    const server = read("server.json");
    expect(server.version).toBe(version);
    expect(server.packages).toHaveLength(1);
    expect(server.packages[0].identifier).toBe(name);
    expect(server.packages[0].version).toBe(version);
  });
});
