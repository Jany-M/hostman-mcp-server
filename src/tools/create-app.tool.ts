import { z } from "zod";
import { AppTypes } from "../types/app-types.enum";
import {
  FrameworksBackend,
  FrameworksFrontend,
} from "../types/app-frameworks.type";
import { ToolNames } from "../types/tool-names.enum";
import { createToolResponse } from "../utils";
import { createAppAction } from "../actions/create-app.action";
import { CreateAppParams } from "../types/create-app-params.type";
import { getVcsProvidersAction } from "../actions/get-vcs-providers.action";
import { getAllowedPresetsAction } from "../actions/get-allowed-presets.action";
import { ResourceNames } from "../types/resource-names.enum";
import { getDeploySettingsAction } from "../actions/get-deploy-settings.action";

const frameworks = [
  ...Object.values(FrameworksFrontend),
  ...Object.values(FrameworksBackend),
];

const inputSchema = {
  type: z
    .nativeEnum(AppTypes, {
      description: `Application type (frontend/backend). MUST be auto-detected from the project structure`,
    })
    .describe(
      "REQUIRED FIELD - application type must be determined (frontend or backend)"
    ),

  provider_id: z
    .string({
      description: `ID of a connected VCS provider in Hostman. AUTOMATICALLY query connected providers via tool ${ToolNames.GET_VCS_PROVIDER_BY_REPOSITORY_URL} and pick the one matching the repository name. If none match, create a new one automatically using tool ${ToolNames.ADD_VCS_PROVIDER}.`,
    })
    .uuid("Provider ID must be a valid UUID")
    .describe("REQUIRED FIELD - VCS provider ID"),

  repository_id: z
    .string({
      description: `Repository ID in Hostman. AUTOMATICALLY query connected repositories via tool ${ToolNames.GET_VCS_PROVIDER_REPOSITORIES} using provider_id and pick the one matching by name. If none match, do NOT create a new repository automatically.`,
    })
    .uuid("Repository ID must be a valid UUID")
    .describe("REQUIRED FIELD - repository ID"),

  repository_url: z
    .string({
      description:
        "URL of the connected repository. AUTOMATICALLY read it from .git/refs/remotes/origin/ without running terminal commands. URL must be in the form https://github.com/user/repo",
    })
    .url("URL must be valid")
    .describe("REQUIRED FIELD - repository URL"),

  preset_id: z
    .number({
      description: `Application preset ID in Hostman. AUTOMATICALLY query available presets via the ${ResourceNames.ALLOWED_PRESETS} resource and pick the first one suitable for the detected application type and framework`,
    })
    .int("Preset ID must be an integer")
    .positive("Preset ID must be a positive number")
    .describe("REQUIRED FIELD - preset ID"),

  framework: z
    .union(
      [z.nativeEnum(FrameworksFrontend), z.nativeEnum(FrameworksBackend)],
      {
        description:
          "Application framework. AUTOMATICALLY detect it from the project structure by analyzing package.json, configuration files, and directory layout. If a Dockerfile or docker-compose file is present, treat it as a backend application with type docker or docker-compose. If detection is not possible, ask the user.",
      }
    )
    .describe(
      "REQUIRED FIELD - application framework (React, Vue, Angular, Next.js, Django, Express, Laravel, Docker, etc.). If a Dockerfile or docker-compose file is present, treat it as a backend application with type docker or docker-compose."
    )
    .refine((framework) => frameworks.includes(framework), {
      message:
        "Framework must be one of: " + frameworks.join(", "),
    }),

  commit_sha: z
    .string({
      description:
        "SHA of the active remote branch commit. AUTOMATICALLY read it from .git/refs/remotes/origin/HEAD or the appropriate branch WITHOUT running terminal commands. Must be the full SHA (40 characters)",
    })
    .min(40, "SHA must be the full one, not abbreviated")
    .max(40, "SHA must be exactly 40 characters")
    .regex(
      /^[a-f0-9]{40}$/i,
      "SHA must contain only hexadecimal characters (a-f, 0-9)"
    )
    .refine((sha) => sha.trim().length === 40, {
      message: "Commit SHA must be exactly 40 characters (excluding whitespace)",
    })
    .describe("REQUIRED FIELD - commit SHA (40 characters)"),

  branch_name: z
    .string({
      description:
        "Active branch. AUTOMATICALLY read it from .git/HEAD without running terminal commands.",
    })
    .refine((branch) => branch.trim().length > 0, {
      message: "Invalid branch name",
    })
    .describe("REQUIRED FIELD - branch name"),

  name: z
    .string({
      description: "Application name (2-3 words).",
    })
    .min(3, "Name must contain at least 3 characters")
    .max(80, "Name is too long (maximum 80 characters)")
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      "Name may contain only letters, digits, spaces, dashes, and underscores"
    )
    .describe("REQUIRED FIELD - application name"),

  build_cmd: z
    .string({
      description: `Build command. AUTOMATICALLY determine it based on the framework and project structure. You MAY use the ${ResourceNames.DEPLOY_SETTINGS} resource to get default settings for a specific framework. REQUIRED for all applications`,
    })
    .describe("REQUIRED FIELD - build command"),

  envs: z
    .record(z.string(), {
      description:
        "Critical information that affects how the application runs. The user must provide all environment variables.",
    })
    .describe(
      "REQUIRED FIELD - environment variables. The user must provide them"
    )
    .default({}),

  comment: z
    .string({
      description: "Application comment",
    })
    .max(200, "Comment is too long")
    .refine((comment) => comment.trim().length > 0, {
      message: "Comment cannot consist of whitespace only",
    })
    .default("Application created via MCP server")
    .describe("OPTIONAL FIELD - comment"),

  index_dir: z
    .string({
      description: `Directory containing the index file (FRONTEND applications only). Use the ${ResourceNames.DEPLOY_SETTINGS} resource to get default settings for a specific framework.`,
    })
    .describe("FRONTEND applications only - directory with the index file")
    .optional(),

  run_cmd: z
    .string({
      description: `Run command. Use the ${ResourceNames.DEPLOY_SETTINGS} resource to get default settings for a specific framework. REQUIRED for backend applications`,
    })
    .describe("REQUIRED FIELD for backend applications - run command"),

  system_dependencies: z
    .array(z.string(), {
      description:
        "System dependencies. AUTOMATICALLY determine them from the framework and project structure if needed.",
    })
    .describe("OPTIONAL FIELD - system dependencies (if required)")
    .default([]),

  is_auto_deploy: z
    .literal(false, {
      description: "ALWAYS false when creating via the MCP server",
    })
    .default(false)
    .describe("REQUIRED FIELD - always false"),
};

const handler = async (params: CreateAppParams) => {
  try {
    const [providers, presets, deploySettings] = await Promise.all([
      getVcsProvidersAction(),
      getAllowedPresetsAction(),
      getDeploySettingsAction(),
    ]);
    const repositoryName = params.repository_url
      .split("/")
      .pop()
      ?.replace(".git", "");
    const provider = providers?.find(
      (provider) => repositoryName && provider.login.includes(repositoryName)
    );

    if (!provider) {
      return createToolResponse(
        `❌ Could not find a VCS provider for repository "${params.repository_url}". Add a VCS provider using tool ${ToolNames.ADD_VCS_PROVIDER}`
      );
    }

    if (!presets) {
      return createToolResponse(
        `❌ Failed to fetch the preset list for creating application "${params.name}" in Hostman`
      );
    }

    const presetType =
      params.type === AppTypes.FRONTEND
        ? "frontend_presets"
        : "backend_presets";
    let preset = presets[presetType]?.find(
      (preset) => preset.id === params.preset_id
    );

    if (!preset) {
      preset = presets[presetType]?.[0];
    }
    if (!preset) {
      return createToolResponse(
        `❌ Invalid preset ID for creating application "${params.name}" in Hostman. Use the ${ResourceNames.ALLOWED_PRESETS} resource to fetch the list of available presets`
      );
    }

    const appParams = {
      ...params,
      preset_id: preset.id,
      provider_id: provider.provider_id,
    };

    const deploySetting = deploySettings?.find(
      (setting) => setting.framework === params.framework
    );
    if (deploySetting) {
      params.build_cmd = deploySetting.build_cmd;
      params.run_cmd = deploySetting.run_cmd;
      params.index_dir = deploySetting.index_dir;
    }

    const app = await createAppAction(appParams);

    if (!app) {
      return createToolResponse(
        `❌ Failed to create application "${params.name}" in Hostman`
      );
    }

    return createToolResponse(`✅ Application "${
      app.name
    }" was successfully created in Hostman!

📋 Application details:
• Name: ${app.name}
• Type: ${app.type}
• Framework: ${app.framework}
• Branch: ${app.branch}
• IP: ${app.ip}
${
  app.domains.length > 0
    ? `• The application will be available at: ${app.domains[0].fqdn}`
    : ""
}
• Preset: ${app.preset_id}
${
  app.configuration
    ? `• Configuration: ${JSON.stringify(app.configuration)}`
    : ""
}
MAKE SURE TO NOTIFY THE USER that before using the application they must manually configure environment variables in the Hostman control panel, since the chatbot does not have access to the project's .env file.
🎉 The application will be ready shortly!`);
  } catch (error: unknown) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to create the application. Reason: ${error.message}`
      );
    }
    return createToolResponse(`❌ Unknown error while creating the application`);
  }
};

export const createAppTool = {
  name: ToolNames.CREATE_HOSTMAN_APP,
  title: "Create an application in Hostman",
  description: `Creates an application in Hostman with automatic detection of project parameters.`,
  inputSchema,
  handler,
};
