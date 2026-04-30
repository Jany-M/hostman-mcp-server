import { PromptNames } from "../types/prompt-names.enum";
import { ResourceNames } from "../types/resource-names.enum";

export const createAppPrompt = {
  name: PromptNames.CREATE_APP_PROMPT,
  title: "Prompt for creating an application in Hostman",
  description: `Explains to the model how to create an application in Hostman with automatic detection of project parameters.`,
  config: {
    title: "Prompt for creating an application in Hostman",
    description:
      "Helps the user create an application in Hostman with automatic detection of project parameters",
  },
  handler: async () => {
    const prompt = `Creating an application in Hostman. Your task is to help the user create an application with automatic detection of all required parameters.
Analyze the project structure. If a Dockerfile or docker-compose file is present, treat it as a backend application with type docker or docker-compose.
Determine the application type (frontend/backend) from the project structure.
Determine the framework from package.json, configuration files, and the directory layout.
RUN A TERMINAL COMMAND TO READ ENVIRONMENT VARIABLES FROM THE .env FILE.
Get the repository URL from .git/config.
Get the active origin branch from .git/HEAD.
Get the commit SHA from .git/refs/remotes/origin/HEAD.
Fetch the list of presets via the ${ResourceNames.ALLOWED_PRESETS} resource and pick the right one based on the application type.
Fetch deploy settings via the ${ResourceNames.DEPLOY_SETTINGS} resource and pick the right one based on the application type and framework.
Fetch the provider list via the ${ResourceNames.VCS_PROVIDERS} resource.
Fetch the repository list via the ${ResourceNames.VCS_PROVIDER_REPOSITORIES} resource and pick the right one based on the connected repository URL.
If the right repository is missing in ${ResourceNames.VCS_PROVIDER_REPOSITORIES}, create a new one.

Workflow example
1. Analyze the project structure
2. Determine the type and framework: frontend (React)
3. Read Git information
4. Pick the matching preset
5. Read deploy settings for React
6. Configure the VCS provider
7. Create the application`;

    return {
      messages: [
        {
          role: "assistant" as const,
          content: {
            type: "text" as const,
            text: "You are an assistant for working with Hostman. You help the user create an application in Hostman with automatic detection of project parameters.",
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
