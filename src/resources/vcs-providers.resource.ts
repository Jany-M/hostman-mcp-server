import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getVcsProvidersAction } from "../actions/get-vcs-providers.action";
import { ResourceNames } from "../types/resource-names.enum";
import { createResourceResponse } from "../utils";

export const vcsProvidersResource = {
  name: ResourceNames.VCS_PROVIDERS,
  uri: "vcs-provider://all",
  template: new ResourceTemplate("vcs-provider://all", { list: undefined }),
  title: "Available VCS providers",
  description: "List of available VCS providers in Hostman",
  handler: async (uri: URL) => {
    try {
      const result = await getVcsProvidersAction();

      if (!result || result.length === 0) {
        return createResourceResponse(
          uri.href,
          "No VCS providers available"
        );
      }

      return createResourceResponse(uri.href, JSON.stringify(result, null, 2));
    } catch (error: unknown) {
      if (error instanceof Error) {
        return createResourceResponse(
          uri.href,
          `Failed to fetch VCS providers. Reason: ${error.message}`
        );
      }

      return createResourceResponse(
        uri.href,
        `Failed to fetch VCS providers`
      );
    }
  },
};
