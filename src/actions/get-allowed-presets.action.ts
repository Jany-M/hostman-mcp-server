import { appsApiClient } from "../api";

export const getAllowedPresetsAction = async () => {
  try {
    const response = await appsApiClient.getAllowedPresets();

    return response;
  } catch (error) {
    console.error("❌ Failed to fetch presets:", error);
    throw error;
  }
};
