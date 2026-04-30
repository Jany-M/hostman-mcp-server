import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ResourceNames } from "../types/resource-names.enum";
import { createResourceResponse } from "../utils";
import { getVpcsAction } from "../actions/get-vpcs.action";
import { ToolNames } from "../types/tool-names.enum";

export const getVpcsResource = {
  name: ResourceNames.GET_VPCS,
  uri: "vpc://all",
  template: new ResourceTemplate("vpc://all", { list: undefined }),
  title: "User's VPC list",
  description:
    "List of virtual private clouds (VPCs) for the current user in Hostman",
  handler: async (uri: URL) => {
    try {
      const result = await getVpcsAction();

      if (!result || result.length === 0) {
        return createResourceResponse(uri.href, `No VPCs available. Create the first one using tool ${ToolNames.CREATE_VPC}`);
      }

      return createResourceResponse(uri.href, JSON.stringify(result, null, 2));
    } catch (error: unknown) {
      if (error instanceof Error) {
        return createResourceResponse(
          uri.href,
          `Failed to fetch VPC list. Reason: ${error.message}`
        );
      }

      return createResourceResponse(uri.href, `Failed to fetch VPC list`);
    }
  },
};
