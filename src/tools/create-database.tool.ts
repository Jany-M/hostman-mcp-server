import { z } from "zod";
import { createToolResponse, getPresetDatabaseType } from "../utils";
import { createDatabaseAction } from "../actions/create-database.action";
import { ToolNames } from "../types/tool-names.enum";
import { DatabaseTypes } from "../types/database-types.enum";
import { AvailabilityZones } from "../types/availability-zones.enum";
import { dbaasApiClient } from "../api";
import { ResourceNames } from "../types/resource-names.enum";

const inputSchema = {
  name: z
    .string({
      description: "Database name",
    })
    .min(3, "Name cannot be empty")
    .describe("REQUIRED FIELD - database name"),
  type: z
    .nativeEnum(DatabaseTypes)
    .describe("REQUIRED FIELD - database type"),
  preset_id: z
    .number({
      description: "Database preset configuration ID",
    })
    .int("Preset ID must be an integer")
    .positive("Preset ID must be a positive number")
    .describe("REQUIRED FIELD - preset ID"),
  availability_zone: z
    .nativeEnum(AvailabilityZones)
    .describe("REQUIRED FIELD - availability zone"),
  admin_password: z
    .string({
      description: "Database admin password",
    })
    .min(8, "Password must contain at least 8 characters")
    .describe("REQUIRED FIELD - admin password"),
  floating_ip: z
    .string({
      description: "Floating IP address used to connect to the database",
    })
    .ip({
      version: "v4",
      message: "Floating IP must be a valid IPv4 address",
    })
    .describe("REQUIRED FIELD - floating IP address"),
  vpc_id: z
    .string({
      description: `Virtual private cloud (VPC) ID. The VPC list is available via the ${ResourceNames.GET_VPCS} resource`,
    })
    .min(1, "VPC ID cannot be empty")
    .describe("REQUIRED FIELD - VPC ID"),
  hash_type: z
    .string({
      description: "Password hashing type",
    })
    .default("caching_sha2")
    .describe(
      "OPTIONAL FIELD - hashing type (default: caching_sha2)"
    ),
  auto_backups: z
    .boolean({
      description: "Whether to enable automatic backups",
    })
    .default(true)
    .describe(
      "OPTIONAL FIELD - automatic backups (default: true)"
    ),
};

const handler = async (params: {
  name: string;
  type: DatabaseTypes;
  preset_id: number;
  availability_zone: AvailabilityZones;
  admin_password: string;
  floating_ip: string;
  vpc_id: string;
  hash_type?: "caching_sha2";
}) => {
  try {
    const availableZones = Object.values(AvailabilityZones);

    if (!availableZones.includes(params.availability_zone)) {
      return createToolResponse(
        `❌ Invalid availability zone: ${params.availability_zone}. Pick one from: ${availableZones.join(", ")}`
      );
    }

    const availableTypes = Object.values(DatabaseTypes);

    if (!availableTypes.includes(params.type)) {
      return createToolResponse(
        `❌ Invalid database type: ${params.type}. Pick one from: ${availableTypes.join(", ")}`
      );
    }

    const allPresets = await dbaasApiClient.getDatabasePresets();
    const availablePresets = allPresets.filter(preset => preset.type === getPresetDatabaseType(params.type));

    if (!availablePresets || !availablePresets.length) {
      return createToolResponse(
        `❌ Failed to fetch the list of database presets. Make sure database type "${params.type}" matches the preset type`
      );
    }

    const preset = availablePresets.find(preset => preset.id === params.preset_id);

    if (!preset) {
      return createToolResponse(
        `❌ Invalid preset ID for creating database "${params.name}" in Hostman. Use one of the available presets for this database type ${JSON.stringify(availablePresets, null, 2)}`
      );
    }

    const db = await createDatabaseAction({
      name: params.name,
      type: params.type,
      presetId: params.preset_id,
      availabilityZone: params.availability_zone,
      adminPassword: params.admin_password,
      floatingIp: params.floating_ip,
      vpcId: params.vpc_id,
      hashType: params.hash_type || "caching_sha2",
    });

    if (!db) {
      return createToolResponse(
        `❌ Failed to create database "${params.name}"`
      );
    }

    return createToolResponse(`✅ Database created successfully!

📋 Database details:
• Name: ${db.name}
• ID: ${db.id}
• Type: ${db.type}
• Status: ${db.status}
• Port: ${db.port}
• Availability zone: ${db.availability_zone}
• Location: ${db.location}
• Preset: ${db.preset_id}
• Project: ${db.project_id}
• Hash type: ${db.hash_type}
• Public network: ${db.is_enabled_public_network ? "✅" : "❌"}
• Auto backups: ${db.is_autobackups_enabled ? "✅" : "❌"}
• Secure connection: ${db.is_secure_connection_enabled ? "✅" : "❌"}
• Created: ${new Date(db.created_at).toLocaleString("en-US")}
DATABASE CONNECTION DETAILS WILL BE AVAILABLE IN THE HOSTMAN CONTROL PANEL AFTER CREATION
🎉 The database will be ready shortly!`);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to create the database. Reason: ${error.message}`
      );
    }
    return createToolResponse(`❌ Unknown error while creating the database`);
  }
};

export const createDatabaseTool = {
  name: ToolNames.CREATE_DATABASE,
  title: "Create a database",
  description:
    "Creates a new database in Hostman with the specified parameters",
  inputSchema,
  handler,
};
