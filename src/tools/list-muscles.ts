import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ExerciseApiClient } from "../client.js";
import type { TtlCache } from "../cache.js";
import type { ToolResult } from "../types.js";

export const LIST_MUSCLES_DESCRIPTION = `Lists muscle names by display group. Both muscle names and display group names work as filters in search_exercises. The chest display group contains 'pectoralis major sternal head', 'pectoralis major clavicular head', and 'pectoralis minor'.`;

export function registerListMuscles(
  server: McpServer,
  client: ExerciseApiClient,
  cache: TtlCache,
): void {
  server.tool(
    "list_muscles",
    LIST_MUSCLES_DESCRIPTION,
    async () => {
      const cacheKey = "list_muscles";
      const cached = cache.get<ToolResult>(cacheKey);
      if (cached) return cached;

      const result = await client.listMuscles("list_muscles");
      if (!result.isError) {
        cache.set(cacheKey, result);
        return result;
      }

      const stale = cache.getStale<ToolResult>(cacheKey);
      if (stale) {
        process.stderr.write(
          "WARN: list_muscles refresh failed, serving stale cache\n",
        );
        return stale;
      }

      return result;
    },
  );
}
