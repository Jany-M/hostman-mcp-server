import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getAllowedPresetsAction } from "../actions/get-allowed-presets.action";
import { ResourceNames } from "../types/resource-names.enum";
import { createResourceResponse } from "../utils";

export const allowedPresetsResource = {
  name: ResourceNames.ALLOWED_PRESETS,
  uri: "allowed-presets://all",
  template: new ResourceTemplate("allowed-presets://all", { list: undefined }),
  title: "Allowed application presets",
  description:
    "List of available presets for creating applications in Hostman",
  handler: async (uri: URL) => {
    try {
      const result = await getAllowedPresetsAction();

      if (!result) {
        return createResourceResponse(uri.href, "No presets available");
      }

      return createResourceResponse(uri.href, JSON.stringify(result, null, 2));
    } catch (error: unknown) {
      if (error instanceof Error) {
        return createResourceResponse(
          uri.href,
          `Failed to fetch presets. Reason: ${error.message}`
        );
      }

      return createResourceResponse(
        uri.href,
        `Failed to fetch presets`
      );
    }
  },
};
