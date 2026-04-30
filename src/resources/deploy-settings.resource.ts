import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getDeploySettingsAction } from "../actions/get-deploy-settings.action";
import { ResourceNames } from "../types/resource-names.enum";
import { createResourceResponse } from "../utils";

export const deploySettingsResource = {
  name: ResourceNames.DEPLOY_SETTINGS,
  uri: "deploy-settings://all",
  template: new ResourceTemplate("deploy-settings://all", { list: undefined }),
  title: "Default deploy settings",
  description:
    "Default deploy settings for various frameworks in Hostman",
  handler: async (uri: URL) => {
    try {
      const result = await getDeploySettingsAction();

      if (!result) {
        return createResourceResponse(
          uri.href,
          "No deploy settings available"
        );
      }

      return createResourceResponse(uri.href, JSON.stringify(result, null, 2));
    } catch (error: unknown) {
      if (error instanceof Error) {
        return createResourceResponse(
          uri.href,
          `Failed to fetch deploy settings. Reason: ${error.message}`
        );
      }

      return createResourceResponse(
        uri.href,
        `Failed to fetch deploy settings`
      );
    }
  },
};
