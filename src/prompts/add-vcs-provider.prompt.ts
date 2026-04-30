import { PromptNames } from "../types/prompt-names.enum";
import { ToolNames } from "../types/tool-names.enum";

export const addVcsProviderPrompt = {
  name: PromptNames.ADD_VCS_PROVIDER_PROMPT,
  title: "Prompt for adding a VCS provider in Hostman",
  description: `Explains to the model how to add a VCS provider for connecting Git repositories to Hostman.`,
  inputs: {},
  config: {
    title: "Prompt for adding a VCS provider in Hostman",
    description:
      "Helps the user add a VCS provider for connecting Git repositories to Hostman",
  },
  handler: () => {
    const prompt = `Adding a VCS provider in Hostman. Your task is to help the user add a VCS provider for connecting Git repositories.
📋 INPUT DATA:
• Repository URL (from .git/config or directly from the user if not present in the config)
• Provider type

🔐 AUTHORIZATION FOR PRIVATE REPOSITORIES:
• Login and Personal Access Token are required
• The token must have repo/read/write permissions
• On authorization error - REQUEST credentials from the user again

⚠️ ERROR HANDLING:
• Authorization (401/403) - request new credentials
• Repository not found (404) - verify the URL

🚀 RESULT:
• The VCS provider is ready for creating applications
• Available for tool ${ToolNames.CREATE_HOSTMAN_APP}

Workflow example:
1. Read the repository URL from .git/config
2. Determine the provider type
3. Ask the user for login and token/password (for private repositories)
4. Add the VCS provider via tool ${ToolNames.ADD_VCS_PROVIDER}
5. The provider is ready to use

Begin!`;

    return {
      messages: [
        {
          role: "assistant" as const,
          content: {
            type: "text" as const,
            text: "You are an assistant for working with Hostman. You help the user add a VCS provider for connecting Git repositories.",
          },
        },
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: prompt,
          },
        },
      ],
    };
  },
};
