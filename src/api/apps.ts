import { BaseApiClient } from "./client";
import { CreateAppRequestDto } from "../types/dto/create-app-request.dto";
import { CreateAppResponseDto } from "../types/dto/create-app-response.dto";
import { GetPresetsResponseDto } from "../types/dto/get-presets-response.dto";
import { AddVcsProviderRequestDto } from "../types/dto/add-vcs-provider-request.dto";
import { GetVcsProvidersResponseDto } from "../types/dto/get-vcs-providers-response.dto";
import { GetVcsProviderRepositoriesResponseDto } from "../types/dto/get-vcs-provider-repositories-response.dto";
import { AddVcsProviderResponseDto } from "../types/dto/add-vcs-provider-response.dto";
import { GetDeploySettingsResponseDto } from "../types/dto/get-deploy-settings-response.dto";

/**
 * API client for Hostman applications
 */
export class AppsApiClient extends BaseApiClient {
  /**
   * Create a new application
   */
  async createApp(appData: CreateAppRequestDto): Promise<CreateAppResponseDto> {
    return this.post<CreateAppResponseDto>("/api/v1/apps", appData);
  }

  /**
   * Get the list of allowed presets
   */
  async getAllowedPresets(): Promise<GetPresetsResponseDto> {
    return this.get<GetPresetsResponseDto>("/api/v1/presets/apps");
  }

  /**
   * Add a VCS provider
   */
  async addVcsProvider(
    params: AddVcsProviderRequestDto
  ): Promise<AddVcsProviderResponseDto> {
    return this.post<AddVcsProviderResponseDto>("/api/v1/vcs-provider", params);
  }

  /**
   * Get the list of VCS providers
   */
  async getVcsProviders(): Promise<GetVcsProvidersResponseDto> {
    return this.get<GetVcsProvidersResponseDto>("/api/v1/vcs-provider");
  }

  /**
   * Get the list of repositories for a VCS provider
   */
  async getVcsProviderRepositories(
    providerId: string
  ): Promise<GetVcsProviderRepositoriesResponseDto> {
    return this.get<GetVcsProviderRepositoriesResponseDto>(
      `/api/v1/vcs-provider/${providerId}`
    );
  }

  /**
   * Get default deploy settings for applications
   */
  async getDeploySettings(): Promise<GetDeploySettingsResponseDto> {
    return this.get<GetDeploySettingsResponseDto>(
      "/api/v1/deploy-settings/apps"
    );
  }
}

export const appsApiClient: AppsApiClient = new AppsApiClient();
