import { z } from "zod";
import { createToolResponse } from "../utils";
import { ToolNames } from "../types/tool-names.enum";
import { createFloatingIpAction } from "../actions/create-floating-ip.action";
import { AvailabilityZones } from "../types/availability-zones.enum";

const inputSchema = {
  availability_zone: z.nativeEnum(AvailabilityZones)
    .describe("REQUIRED FIELD - availability zone"),
  is_ddos_guard: z
    .boolean({
      description: "Whether to enable DDoS protection for the floating IP",
    })
    .default(false)
    .describe("OPTIONAL FIELD - DDoS protection (default: false)"),
};

const handler = async (params: {
  availability_zone: AvailabilityZones;
  is_ddos_guard?: boolean;
}) => {
  try {
    const availableZones = Object.values(AvailabilityZones);

    if (!availableZones.includes(params.availability_zone)) {
      return createToolResponse(
        `❌ Invalid availability zone: ${params.availability_zone}. Pick one from: ${availableZones.join(", ")}`
      );
    }

    const ip = await createFloatingIpAction(
      params.availability_zone,
      params.is_ddos_guard || false
    );

    if (!ip) {
      return createToolResponse(
        `❌ Failed to create a floating IP in zone "${params.availability_zone}"`
      );
    }

    return createToolResponse(`✅ Floating IP created successfully!

📋 Floating IP details:
• IP address: ${ip.ip}
• ID: ${ip.id}
• Availability zone: ${ip.availability_zone}
• DDoS Guard: ${ip.is_ddos_guard ? "✅ Enabled" : "❌ Disabled"}
• Comment: ${ip.comment || "None"}
• Created: ${new Date(ip.created_at).toLocaleString("en-US")}

🎉 The floating IP is ready to use!`);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to create floating IP. Reason: ${error.message}`
      );
    }
    return createToolResponse(`❌ Unknown error while creating a floating IP`);
  }
};

export const createFloatingIpTool = {
  name: ToolNames.CREATE_FLOATING_IP,
  title: "Create a Floating IP",
  description: "Creates a new floating IP address in the specified availability zone",
  inputSchema,
  handler,
};
