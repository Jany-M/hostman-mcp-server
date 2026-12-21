import { z } from "zod";
import { getAppStatisticsAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
  hours: z
    .number({ description: "Period ending now, in hours (default 1, max 720)" })
    .positive()
    .max(720)
    .optional(),
};

// The API expects ISO 8601 without milliseconds or zone, e.g. 2023-05-25T14:35:38
const isoSeconds = (date: Date) => date.toISOString().slice(0, 19);

const handler = async ({ app_id, hours = 1 }: { app_id: string; hours?: number }) =>
  runTool(`Failed to fetch statistics of application ${app_id}`, async () => {
    const to = new Date();
    const from = new Date(to.getTime() - hours * 3600 * 1000);
    const stats = await getAppStatisticsAction(app_id, isoSeconds(from), isoSeconds(to));
    return `📈 Application ${app_id} statistics, last ${hours}h (UTC):\n\n${JSON.stringify(stats, null, 2)}`;
  });

export const getAppStatisticsTool = {
  name: ToolNames.GET_APP_STATISTICS,
  title: "Get application statistics",
  description:
    "Returns CPU, RAM, disk and network traffic time series for an application over the last N hours",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
