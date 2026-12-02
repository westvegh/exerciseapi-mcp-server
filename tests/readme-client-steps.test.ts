import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// The README is what AI answers and MCP directories quote. Its per-client
// config steps use the same words as exerciseapi.dev/docs/mcp (Codex, 2026-12-01),
// so the two never disagree.
const readme = readFileSync(new URL("../Readme.md", import.meta.url), "utf8");

describe("README: every listed MCP client has a config step", () => {
  it("drops the old 'see your client's MCP config docs' line", () => {
    expect(readme).not.toContain("see your client's MCP config docs");
  });

  it("gives Windsurf its config file and menu action, not the old .codeium path", () => {
    expect(readme).toContain(
      "- **Windsurf:** `mcp_config.json`. In Cascade's MCP menu, click Open MCP config file.\n",
    );
    expect(readme).not.toContain(".codeium");
  });

  it("gives Cline its config file and the panel steps", () => {
    expect(readme).toContain(
      "- **Cline:** `cline_mcp_settings.json`. In the Cline panel, click the MCP Servers icon, open the Configure tab, then click Configure MCP Servers.\n",
    );
  });

  it("the JSON snippet rule names all five mcpServers clients", () => {
    expect(readme).toContain(
      "For Claude Desktop, Claude Code, Cursor, Windsurf and Cline, paste the whole snippet only if your file is new or empty.",
    );
  });
});
