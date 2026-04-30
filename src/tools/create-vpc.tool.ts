import { z } from "zod";
import { createToolResponse } from "../utils";
import { createVpcAction } from "../actions/create-vpc.action";
import { ToolNames } from "../types/tool-names.enum";
import { AvailabilityZones } from "../types/availability-zones.enum";

const inputSchema = {
  availability_zone: z
    .nativeEnum(AvailabilityZones)
    .describe("REQUIRED FIELD - availability zone"),
  name: z
    .string({
      description: "Virtual private cloud name",
    })
    .describe("VPC name")
    .default(""),
  subnet_v4: z
    .string({
      description: "IPv4 subnet in CIDR notation (e.g. 192.168.0.0/24)",
    })
    .regex(
      /^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/,
      "Subnet must be in CIDR notation (e.g. 192.168.0.0/24)"
    )
    .describe("REQUIRED FIELD - IPv4 subnet in CIDR notation"),
};

const handler = async (params: {
  availability_zone: AvailabilityZones;
  name: string;
  subnet_v4: string;
}) => {
  try {
    const availableZones = Object.values(AvailabilityZones);

    if (!availableZones.includes(params.availability_zone)) {
      return createToolResponse(
        `❌ Invalid availability zone: ${params.availability_zone}. Pick one from: ${availableZones.join(", ")}`
      );
    }

    const vpc = await createVpcAction(
      params.availability_zone,
      params.name,
      params.subnet_v4
    );

    if (!vpc) {
      return createToolResponse(
        `❌ Failed to create VPC "${params.name}" in zone "${params.availability_zone}"`
      );
    }

    return createToolResponse(`✅ Virtual private cloud created successfully!

📋 VPC details:
• Name: ${vpc.name}
• ID: ${vpc.id}
• Availability zone: ${vpc.availability_zone}
• Location: ${vpc.location}
• IPv4 subnet: ${vpc.subnet_v4}
• Type: ${vpc.type}
• Description: ${vpc.description || "None"}
• Public IP: ${vpc.public_ip || "None"}
• Created: ${new Date(vpc.created_at).toLocaleString("en-US")}
• Busy addresses: ${vpc.busy_address.join(", ")}

🎉 The VPC is ready to use!`);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to create VPC. Reason: ${error.message}`
      );
    }
    return createToolResponse(`❌ Unknown error while creating VPC`);
  }
};

export const createVpcTool = {
  name: ToolNames.CREATE_VPC,
  title: "Create a virtual private cloud (VPC)",
  description:
    "Creates a new virtual private cloud in the specified availability zone",
  inputSchema,
  handler,
};
