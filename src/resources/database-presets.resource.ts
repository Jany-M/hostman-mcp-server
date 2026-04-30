import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getDatabasePresetsAction } from "../actions/get-database-presets.action";
import { ResourceNames } from "../types/resource-names.enum";
import { createResourceResponse } from "../utils";

export const databasePresetsResource = {
  name: ResourceNames.DATABASE_PRESETS,
  uri: "database-presets://all",
  template: new ResourceTemplate("database-presets://all", { list: undefined }),
  title: "Database presets",
  description: "List of available preset configurations for creating databases",
  handler: async (uri: URL) => {
    try {
      const presets = await getDatabasePresetsAction();

      if (!presets || !presets.length) {
        return createResourceResponse(
          uri.href,
          "❌ Failed to fetch the list of database presets"
        );
      }

      return createResourceResponse(uri.href, JSON.stringify(presets, null, 2));
    } catch (error: unknown) {
      if (error instanceof Error) {
        return createResourceResponse(
          uri.href,
          `❌ Failed to fetch database presets: ${error.message}`
        );
      }

      return createResourceResponse(
        uri.href,
        "❌ Unknown error while fetching database presets"
      );
    }
  },
};
