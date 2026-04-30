import { z } from "zod";
import { createToolResponse } from "../utils";
import { AddVcsProviderRequestDto } from "../types/dto/add-vcs-provider-request.dto";
import { addVcsProviderAction } from "../actions/add-vcs-provider.action";
import { ToolNames } from "../types/tool-names.enum";
import { VcsProviders } from "../types/vcs-providers.enum";

const inputSchema = {
  url: z
    .string({
      description: `Repository URL in HTTPS format. Example: https://github.com/username/repo.git. AUTOMATICALLY read it from .git/config when not provided explicitly`,
    })
    .url("URL must be valid"),
  login: z
    .string({
      description: `LOGIN FOR REPOSITORY ACCESS.
        🔒 REQUIRED for private repositories!

        If an authorization error occurs while adding the provider:
        • Ask the user for login and password/token
        • On authorization error - REQUEST new credentials again`,
    })
    .optional(),
  password: z
    .string({
      description: `PASSWORD OR TOKEN FOR REPOSITORY ACCESS.
        🔒 REQUIRED for private repositories!

        Options:
        • Personal Access Token (recommended)
        • Account password

        If an authorization error occurs while adding the provider:
        • Ask the user for token/password
        • On authorization error - REQUEST new credentials again`,
    })
    .optional(),
  provider_type: z.nativeEnum(VcsProviders, {
    description: "VCS provider type",
  }),
};

const handler = async (params: AddVcsProviderRequestDto) => {
  try {

    if (!params.provider_type) {
      return createToolResponse(
        `❌ VCS provider type is not specified!`
      );
    }

    if (params.provider_type === VcsProviders.GIT) {
      await addVcsProviderAction(params);
    } else {
      return createToolResponse(
        `❌ Unsupported VCS provider type: use git to connect via URL`
      );
    }


    return createToolResponse(`✅ VCS provider added successfully!

📋 Provider details:
• Type: ${params.provider_type}
• URL: ${params.url}
${params.login ? `• Login: ${params.login}` : ""}
${params.password ? `• Password/token: ***` : ""}

🎉 The provider is ready to deploy applications!`);
  } catch (error) {
    if (error instanceof Error) {
      const errorMessage = error.message.toLowerCase();

      if (
        errorMessage.includes("unauthorized") ||
        errorMessage.includes("403") ||
        errorMessage.includes("401")
      ) {
        return createToolResponse(
          `❌ AUTHORIZATION ERROR while adding VCS provider!

🔍 Reason: insufficient access rights or invalid credentials

💡 SOLUTION: verify the login and token/password

🔄 CREDENTIALS MUST BE RE-REQUESTED:
• Login (username)
• Password/token with the required access scopes

Error details: ${error.message}`
        );
      }

      if (
        errorMessage.includes("repository not found") ||
        errorMessage.includes("404") ||
        errorMessage.includes("not found")
      ) {
        return createToolResponse(
          `❌ REPOSITORY NOT FOUND!

🔍 Reason: the repository does not exist or is unreachable

💡 SOLUTION:
• Verify the repository URL
• Make sure the repository exists
• Check repository access rights

Current URL: ${params.url}`
        );
      }

      return createToolResponse(
        `❌ Failed to add VCS provider!

🔍 Error details: ${error.message}

💡 For private repositories, make sure that:
• A valid login is provided
• A valid token/password with proper access rights is provided
• The token has the required scopes (repo, read/write)`
      );
    }

    return createToolResponse(
      `❌ Unknown error while adding VCS provider. Try again.`
    );
  }
};

export const addVcsProviderTool = {
  name: ToolNames.ADD_VCS_PROVIDER,
  title: "Add a VCS provider",
  description: `Adds a new VCS provider to connect Git repositories to Hostman`,
  inputSchema,
  handler,
};
